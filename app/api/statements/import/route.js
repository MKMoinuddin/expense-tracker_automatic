import { createHash } from "node:crypto";
import { auth } from "@/auth";
import connectDb from "@/db/connectDb";
import Expense from "@/app/models/expense";
import Income from "@/app/models/income";

export const runtime = "nodejs";

const validDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

export async function POST(request) {
  try {
    const session = await auth();
    const userId = session?.user?.name;
    if (!userId) {
      return Response.json({ success: false, message: "Please sign in before importing transactions." }, { status: 401 });
    }

    const body = await request.json();
    if (!Array.isArray(body.transactions) || body.transactions.length === 0 || body.transactions.length > 500) {
      return Response.json({ success: false, message: "Provide between 1 and 500 reviewed transactions." }, { status: 400 });
    }

    await connectDb();

    let imported = 0;
    let duplicates = 0;
    const errors = [];

    for (const [index, transaction] of body.transactions.entries()) {
      const amount = Number(transaction.amount);
      const type = transaction.type;
      const note = String(transaction.note || "").trim().slice(0, 1000);
      const category = String(transaction.category || "other").trim().toLowerCase().slice(0, 80) || "other";
      const date = transaction.date;
      const bankName = String(body.bankName || "Unknown bank").trim().slice(0, 100);

      if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000_000 ||
          !["credit", "debit"].includes(type) || !validDate(date) || !note) {
        errors.push({ index, message: "Invalid amount, type, date or note." });
        continue;
      }

      const normalizedNote = note.toLowerCase().replace(/\s+/g, " ");
      const importHash = createHash("sha256")
        .update([userId, date, amount.toFixed(2), type, normalizedNote].join("|"))
        .digest("hex");

      const Model = type === "debit" ? Expense : Income;
      const exists = await Model.findOne({ userId, importHash }).select("_id").lean();
      if (exists) {
        duplicates += 1;
        continue;
      }

      try {
        if (type === "debit") {
          await Expense.create({
            userId,
            title: note.slice(0, 120),
            amount: String(amount),
            category,
            description: note,
            date: new Date(`${date}T00:00:00.000Z`),
            importHash,
            bankName,
            originalNote: note
          });
        } else {
          await Income.create({
            userId,
            source: category,
            amount: String(amount),
            date: new Date(`${date}T00:00:00.000Z`),
            category,
            description: note,
            importHash,
            bankName,
            originalNote: note
          });
        }
        imported += 1;
      } catch (error) {
        if (error?.code === 11000) {
          duplicates += 1;
        } else {
          errors.push({ index, message: "Could not save this transaction." });
        }
      }
    }

    return Response.json({
      success: true,
      imported,
      duplicates,
      failed: errors.length,
      errors: errors.slice(0, 20)
    });
  } catch (error) {
    console.error("Statement import failed:", error);
    return Response.json({ success: false, message: "Could not save the imported transactions." }, { status: 500 });
  }
}
