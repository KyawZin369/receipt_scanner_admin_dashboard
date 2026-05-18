import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import type { ExpenseRow } from "../types";
import { sumExpenseItems } from "../utils/money";
import { formatDate } from "../utils/date";

export function ExpensesTablePage() {
  const [rows, setRows] = useState<ExpenseRow[]>([]);
  const [q, setQ] = useState("");
  const [mart, setMart] = useState<string>("all");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setErr(null);
      setLoading(true);
      try {
        const { data } = await api.get<{ expenses: ExpenseRow[] }>("/expenses");
        if (!cancelled) setRows(data.expenses ?? []);
      } catch {
        if (!cancelled) setErr("Could not load expenses.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const martOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      const m = (r.mart_name || "").trim();
      if (m) set.add(m);
    }
    return ["all", ...[...set].sort()];
  }, [rows]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (mart !== "all" && (r.mart_name || "").trim() !== mart) return false;
      if (!needle) return true;
      const blob = `${r.merchant ?? ""} ${r.date ?? ""} ${r.currency ?? ""} ${r.mart_name ?? ""} ${r.linked_income_id ?? ""}`.toLowerCase();
      return blob.includes(needle);
    });
  }, [rows, q, mart]);

  if (loading) return <div className="panel muted">Loading expenses…</div>;
  if (err) return <div className="panel error">{err}</div>;

  return (
    <div className="stack">
      <div className="toolbar">
        <input
          className="input"
          placeholder="Search merchant, date, mart, linked income…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input select" value={mart} onChange={(e) => setMart(e.target.value)}>
          {martOptions.map((m) => (
            <option key={m} value={m}>
              {m === "all" ? "All marts" : m}
            </option>
          ))}
        </select>
        <span className="toolbar-meta">
          {filtered.length} of {rows.length} receipts
        </span>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Merchant</th>
              <th>Date</th>
              <th>Currency</th>
              <th>Line total</th>
              <th>Mart</th>
              <th>Linked income</th>
              <th>Linked amt</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={`${r.merchant}-${r.date}-${i}`}>
                <td>{r.merchant ?? "—"}</td>
                <td className="nowrap">{formatDate(r.date)}</td>
                <td>{r.currency ?? "—"}</td>
                <td>{sumExpenseItems(r.items).toFixed(2)}</td>
                <td>{r.mart_name?.trim() || "—"}</td>
                <td className="mono">{r.linked_income_id?.trim() || "—"}</td>
                <td>{r.linked_income_amount?.trim() || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 ? <div className="panel muted">No rows match.</div> : null}
      </div>
    </div>
  );
}
