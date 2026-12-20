import { auth } from "@/auth";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_FILE_SIZE = 12 * 1024 * 1024;
const DATE_RE = /\b(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|\d{4}[\/.-]\d{1,2}[\/.-]\d{1,2})\b/;
// Bank statement amounts normally have two decimal places. Requiring decimals
// prevents UPI reference numbers from being mistaken for transaction amounts.
const AMOUNT_RE = /(?:₹|INR\s*)?\(?-?\d[\d,]*\.\d{2}\)?/g;

const CATEGORY_BY_SHORTCUT = Object.freeze({
  food: "food",
  shop: "shopping",
  edtn: "education",
  trvl: "travel",
  hlth: "health",
  enmt: "entertainment",
  bill: "bills",
  othr: "other",
});

function normalizeDate(raw, yearHint) {
  if (!raw) return "";
  const parts = raw.split(/[\/.-]/).map(Number);
  let year, month, day;
  if (parts[0] > 999) [year, month, day] = parts;
  else {
    [day, month, year] = parts;
    if (year < 100) year += year < 70 ? 2000 : 1900;
    if (year < 1900 && yearHint) year = yearHint;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
  return date.toISOString().slice(0, 10);
}

function amountValues(line) {
  return [...line.matchAll(AMOUNT_RE)].map((match) => {
    const raw = match[0];
    const value = Number(raw.replace(/[^\d.-]/g, ""));
    return Number.isFinite(value)
      ? { raw, value, negative: raw.includes("-") || (raw.startsWith("(") && raw.endsWith(")")) }
      : null;
  }).filter(Boolean);
}

// The SBI statement puts category shortcuts on continuation lines, for example
// UPI/DR/.../XX8006@axl/food. Search the complete transaction description.
function categorizeFromShortcut(description) {
  const match = description.match(/@axl\/([a-z]{4})(?![a-z])/i);
  if (!match) return "Miscellaneous";
  return CATEGORY_BY_SHORTCUT[match[1].toLowerCase()] || "Miscellaneous";
}

function parseTransactions(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const transactions = [];
  let yearHint = new Date().getFullYear();

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const dateMatch = line.match(DATE_RE);
    if (!dateMatch) continue;

    const date = normalizeDate(dateMatch[1], yearHint);
    if (!date) continue;
    yearHint = Number(date.slice(0, 4));

    const lower = line.toLowerCase();
    if (/opening balance|closing balance|brought forward|carried forward|statement summary|total debit|total credit/.test(lower)) continue;

    const values = amountValues(line);
    if (!values.length) continue;

    // SBI UPI entries use UPI/DR/ for debits and UPI/CR/ for credits.
    const isCredit = /UPI\/CR\//i.test(line) || /\bDEP\s+TFR\b/i.test(line);
    const isDebit = /UPI\/DR\//i.test(line) || /\bWDL\s+TFR\b/i.test(line);
    const signed = values.find((value) => value.negative);
    let type = signed ? "debit" : isCredit && !isDebit ? "credit" : isDebit ? "debit" : isCredit ? "credit" : "";

    // In the SBI table the final decimal value is the running balance and the
    // value immediately before it is the debit/credit transaction amount.
    let amountEntry = signed || (values.length >= 2 ? values[values.length - 2] : values[0]);
    if (!type && values.length >= 3) {
      const debitColumn = values[0].value;
      const creditColumn = values[1].value;
      if (debitColumn > 0 && creditColumn === 0) {
        type = "debit";
        amountEntry = values[0];
      } else if (creditColumn > 0 && debitColumn === 0) {
        type = "credit";
        amountEntry = values[1];
      }
    }
    if (!type) continue;

    // Join following PDF text rows until the next dated transaction. This is
    // necessary because @axl/category can be on a later line in the Details cell.
    const descriptionLines = [line];
    for (let next = index + 1; next < lines.length; next += 1) {
      if (DATE_RE.test(lines[next])) break;
      if (/^(WDL\s+TFR|DEP\s+TFR)$/i.test(lines[next])) continue;
      if (/^statement summary\b|^please do not share\b/i.test(lines[next])) break;
      descriptionLines.push(lines[next]);
    }

    const fullDescription = descriptionLines
      .join(" ")
      .replace(new RegExp(DATE_RE.source, "g"), " ")
      .replace(AMOUNT_RE, " ")
      .replace(/\s+/g, " ")
      .trim();

    const amount = Math.abs(amountEntry.value);
    if (!amount || amount > 1_000_000_000 || fullDescription.length < 2) continue;

    transactions.push({
      id: `tx-${transactions.length + 1}`,
      date,
      amount: Math.round(amount * 100) / 100,
      type,
      note: fullDescription.slice(0, 1000),
      category: categorizeFromShortcut(fullDescription),
      confidence: 0.85,
    });
  }

  const seen = new Set();
  return transactions.filter((item) => {
    const key = [item.date, item.amount, item.type, item.note.toLowerCase()].join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.name) {
      return Response.json({ success: false, message: "Please sign in before uploading a statement." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("statement");
    if (!file || typeof file.arrayBuffer !== "function") {
      return Response.json({ success: false, message: "Choose a PDF bank statement first." }, { status: 400 });
    }
    if (file.type !== "application/pdf" && !file.name?.toLowerCase().endsWith(".pdf")) {
      return Response.json({ success: false, message: "Only PDF files are supported." }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return Response.json({ success: false, message: "PDF is too large. Please upload a file smaller than 12 MB." }, { status: 413 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") {
      return Response.json({ success: false, message: "The uploaded file does not appear to be a valid PDF." }, { status: 400 });
    }

    const pdf = await getDocument({ data: bytes, useSystemFonts: true }).promise;
    let text = "";
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const rows = new Map();
      for (const item of content.items) {
        if (!item.str?.trim()) continue;
        const y = Math.round(item.transform[5] / 3) * 3;
        rows.set(y, [...(rows.get(y) || []), { x: item.transform[4], text: item.str }]);
      }
      text += [...rows.entries()]
        .sort((a, b) => b[0] - a[0])
        .map(([, items]) => items.sort((a, b) => a.x - b.x).map((item) => item.text).join(" "))
        .join("\n") + "\n";
    }

    if (!text.trim()) {
      return Response.json({
        success: false,
        message: "This PDF appears to be scanned/image-only. This free version currently extracts text-based PDFs; OCR support can be added separately.",
      }, { status: 422 });
    }

    const transactions = parseTransactions(text);
    return Response.json({
      success: true,
      bankName: "State Bank of India",
      currency: "INR",
      transactions,
      warnings: ["Categories are read from the four-letter code after @axl/; unknown or missing codes are assigned Miscellaneous. Review extracted rows before importing."],
    });
  } catch (error) {
    console.error("Local statement extraction failed:", error);
    return Response.json({
      success: false,
      message: "Could not read this PDF. It may be encrypted, damaged, or use an unsupported layout.",
    }, { status: 500 });
  }
}
