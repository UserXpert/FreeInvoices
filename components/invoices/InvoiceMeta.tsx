"use client";

import { useEffect, useState } from "react";
import { CalendarDays, IndianRupee, PenLine } from "lucide-react";

export default function InvoiceMeta({ number, issueDate, dueDate, status, currency, onChange }) {
  const [showSheet, setShowSheet] = useState(false);
  const [tempNumber, setTempNumber] = useState(number);
  const [tempIssueDate, setTempIssueDate] = useState(issueDate);
  const [tempDueDate, setTempDueDate] = useState(dueDate);
  const [tempCurrency, setTempCurrency] = useState(currency);

  // ✅ keep temp values in sync when parent updates form
  useEffect(() => {
    setTempNumber(number);
    setTempIssueDate(issueDate);
    setTempDueDate(dueDate);
    setTempCurrency(currency);
  }, [number, issueDate, dueDate, currency]);

  const duePretty = (() => {
    try { return new Date(dueDate).toLocaleDateString(); } catch { return dueDate; }
  })();

  function handleSave() {
    onChange({
      number: tempNumber,
      issueDate: tempIssueDate,
      dueDate: tempDueDate,
      currency: tempCurrency,
    });
    setShowSheet(false);
  }

  return (
    <section className="bg-white rounded-xl shadow-sm p-3">
      <div className="flex items-center justify-between gap-3">
        {/* Click to open bottom sheet */}
        <div className="text-left cursor-pointer" onClick={() => setShowSheet(true)}>
          <div className="text-base font-medium flex items-center gap-1">
            {number || "INV-XXXX-0001"}
            <PenLine className="h-3 w-3 text-gray-400" />
          </div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" />
            Due on {duePretty}
          </div>
        </div>

        {/* Currency select */}
        <div className="relative">
          <span className="absolute left-2 top-2.5 text-muted-foreground">
            <IndianRupee className="h-4 w-4" />
          </span>
          <select
            className="border rounded-lg pl-8 pr-2 py-2 text-sm"
            value={currency}
            onChange={(e) => onChange({ currency: e.target.value })}
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
      </div>

      {showSheet && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center">
          <button
            aria-label="Close"
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowSheet(false)}
          />
          <div className="bg-white rounded-t-2xl p-4 w-full max-w-md shadow-xl relative z-10 animate-slide-up">
            <div className="mx-auto h-1 w-10 rounded bg-gray-300 mb-3" />
            <h3 className="text-sm font-semibold mb-2">Edit Invoice Details</h3>
            <div className="grid gap-3">
              <label className="text-xs text-gray-600">Invoice Number</label>
              <input
                type="text"
                value={tempNumber}
                onChange={(e) => setTempNumber(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />

              <label className="text-xs text-gray-600">Issue Date</label>
              <input
                type="date"
                value={tempIssueDate}
                onChange={(e) => setTempIssueDate(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />

              <label className="text-xs text-gray-600">Due Date</label>
              <input
                type="date"
                value={tempDueDate}
                onChange={(e) => setTempDueDate(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />

              <label className="text-xs text-gray-600">Currency</label>
              <select
                value={tempCurrency}
                onChange={(e) => setTempCurrency(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>

              <button
                onClick={handleSave}
                className="mt-3 w-full bg-blue-600 text-white rounded-lg py-2 text-sm font-medium"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
