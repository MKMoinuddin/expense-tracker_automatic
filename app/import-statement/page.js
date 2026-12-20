"use client";

import { useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

const money = (value, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(Number(value) || 0);

export default function ImportStatementPage() {
  const { status } = useSession();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [bankName, setBankName] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [transactions, setTransactions] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const selected = useMemo(() => transactions.filter((item) => item.selected), [transactions]);
  const totals = useMemo(() => selected.reduce((acc, item) => {
    if (item.type === "credit") acc.credit += Number(item.amount) || 0;
    else acc.debit += Number(item.amount) || 0;
    return acc;
  }, { credit: 0, debit: 0 }), [selected]);

  const updateTransaction = (id, field, value) => {
    setTransactions((current) => current.map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const scanStatement = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setResult(null);
    if (!file) {
      setError("Please select a bank statement PDF.");
      return;
    }

    const formData = new FormData();
    formData.append("statement", file);
    setLoading(true);
    try {
      const response = await fetch("/api/statements/extract", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Could not scan the PDF.");
      setBankName(data.bankName || "Unknown bank");
      setCurrency(data.currency || "INR");
      setTransactions((data.transactions || []).map((item) => ({ ...item, selected: true })));
      setMessage(data.transactions?.length
        ? `Found ${data.transactions.length} transactions. Review them before importing.`
        : "No transactions were found. Try a clearer or text-based statement.");
    } catch (err) {
      setError(err.message || "Something went wrong while scanning the PDF.");
    } finally {
      setLoading(false);
    }
  };

  const importTransactions = async () => {
    setError("");
    setMessage("");
    if (!selected.length) {
      setError("Select at least one transaction to import.");
      return;
    }
    setImporting(true);
    try {
      const response = await fetch("/api/statements/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bankName,
          transactions: selected.map(({ id, selected: _selected, confidence, ...item }) => item)
        })
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Import failed.");
      setResult(data);
      setMessage(`Imported ${data.imported} transactions. ${data.duplicates} duplicates skipped.`);
      setTransactions([]);
      setFile(null);
    } catch (err) {
      setError(err.message || "Could not import transactions.");
    } finally {
      setImporting(false);
    }
  };

  if (status === "loading") {
    return <main className="mx-auto max-w-5xl p-8">Loading your account…</main>;
  }
  if (status !== "authenticated") {
    return (
      <main className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="text-2xl font-bold">Import bank statement</h1>
        <p className="mt-3">Please sign in to upload and import your transactions.</p>
        <Link className="mt-5 inline-block rounded-lg bg-slate-700 px-5 py-3 text-white" href="/login">Go to login</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">FinTrack · Smart import</p>
          <h1 className="mt-1 text-3xl font-bold">Import bank statement</h1>
          <p className="mt-2 text-slate-600">Upload a PDF from your bank. FinTrack extracts text locally and identifies likely credits, debits and categories without a paid API.</p>
        </div>
        <Link href="/" className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-50">Back to dashboard</Link>
      </div>

      <form onSubmit={scanStatement} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label htmlFor="statement" className="mb-2 block font-semibold">Bank statement PDF</label>
        <input
          id="statement"
          type="file"
          accept="application/pdf,.pdf"
          onChange={(event) => { setFile(event.target.files?.[0] || null); setError(""); setMessage(""); }}
          className="block w-full rounded-lg border border-slate-300 p-3 text-sm"
        />
        <p className="mt-2 text-xs text-slate-500">PDF only · Maximum 12 MB. Your PDF is processed for extraction and is not saved in your FinTrack database.</p>
        {file && <p className="mt-2 text-sm text-slate-700">Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</p>}
        <button disabled={loading || !file} type="submit" className="mt-4 rounded-lg bg-slate-800 px-5 py-3 font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
          {loading ? "Scanning statement…" : "Scan PDF locally"}
        </button>
      </form>

      {error && <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      {message && <div role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{message}</div>}

      {result && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold">Import summary</h2>
          <p className="mt-2 text-sm">Imported: <strong>{result.imported}</strong> · Duplicates skipped: <strong>{result.duplicates}</strong> · Failed: <strong>{result.failed}</strong></p>
          {result.errors?.length > 0 && <p className="mt-2 text-sm text-amber-700">Some rows could not be saved. Review the error details in the API response.</p>}
          <Link href="/transactions" className="mt-3 inline-block text-sm font-semibold underline">View expenses</Link>
          <span className="mx-2 text-slate-400">·</span>
          <Link href="/incomedetails" className="text-sm font-semibold underline">View income</Link>
        </div>
      )}

      {transactions.length > 0 && (
        <>
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Detected bank</p>
              <p className="mt-1 font-semibold">{bankName}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Selected credits</p>
              <p className="mt-1 text-xl font-bold text-emerald-700">{money(totals.credit, currency)}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Selected debits</p>
              <p className="mt-1 text-xl font-bold text-red-700">{money(totals.debit, currency)}</p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Review extracted transactions</h2>
              <p className="mt-1 text-sm text-slate-500">Edit any incorrect field. Only selected rows will be imported.</p>
            </div>
            <button onClick={importTransactions} disabled={importing || selected.length === 0} className="rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-600 disabled:opacity-50">
              {importing ? "Importing…" : `Import ${selected.length} selected`}
            </button>
          </div>

          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-[1050px] w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-3">Import</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Transaction note</th>
                  <th className="p-3">Extraction confidence</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="p-3">
                      <input type="checkbox" checked={item.selected} onChange={(event) => updateTransaction(item.id, "selected", event.target.checked)} aria-label={`Select transaction ${item.id}`} />
                    </td>
                    <td className="p-3"><input type="date" value={item.date} onChange={(event) => updateTransaction(item.id, "date", event.target.value)} className="rounded border border-slate-300 p-2" /></td>
                    <td className="p-3">
                      <select value={item.type} onChange={(event) => updateTransaction(item.id, "type", event.target.value)} className="rounded border border-slate-300 p-2">
                        <option value="debit">Debit</option>
                        <option value="credit">Credit</option>
                      </select>
                    </td>
                    <td className="p-3"><input type="number" min="0.01" step="0.01" value={item.amount} onChange={(event) => updateTransaction(item.id, "amount", event.target.value)} className="w-32 rounded border border-slate-300 p-2" /></td>
                    <td className="p-3"><input value={item.category} onChange={(event) => updateTransaction(item.id, "category", event.target.value)} className="w-36 rounded border border-slate-300 p-2" /></td>
                    <td className="p-3"><textarea rows={2} value={item.note} onChange={(event) => updateTransaction(item.id, "note", event.target.value)} className="w-72 rounded border border-slate-300 p-2" /></td>
                    <td className="p-3">
                      <span className={item.confidence < 0.7 ? "font-semibold text-amber-700" : "text-emerald-700"}>{Math.round(item.confidence * 100)}%</span>
                    </td>
                    <td className="p-3"><button type="button" onClick={() => setTransactions((current) => current.filter((row) => row.id !== item.id))} className="text-red-700 underline">Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-amber-700">Please compare every extracted row with your bank statement before importing. Local rule-based extraction is not guaranteed to understand every bank layout.</p>
        </>
      )}
    </main>
  );
}
