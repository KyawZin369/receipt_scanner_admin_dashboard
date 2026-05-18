import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import type { IncomeRow } from "../types";
import { formatDateTime } from "../utils/date";

const RECURRENCE = ["all", "one_time", "monthly", "weekly", "yearly"] as const;

export function IncomeTablePage() {
  const [rows, setRows] = useState<IncomeRow[]>([]);
  const [q, setQ] = useState("");
  const [rec, setRec] = useState<(typeof RECURRENCE)[number]>("all");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setErr(null);
      setLoading(true);
      try {
        const { data } = await api.get<{ incomes: IncomeRow[] }>("/incomes");
        if (!cancelled) setRows(data.incomes ?? []);
      } catch {
        if (!cancelled) setErr("Could not load incomes.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (rec !== "all" && (r.recurrence || "").toLowerCase() !== rec) return false;
      if (!needle) return true;
      const blob = `${r.name} ${r.amount} ${r.description} ${r.recurrence}`.toLowerCase();
      return blob.includes(needle);
    });
  }, [rows, q, rec]);

  if (loading) return <div className="panel muted">Loading income…</div>;
  if (err) return <div className="panel error">{err}</div>;

  return (
    <div className="stack">
      <div className="toolbar">
        <input
          className="input"
          placeholder="Search name, amount, description…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input select" value={rec} onChange={(e) => setRec(e.target.value as typeof rec)}>
          {RECURRENCE.map((v) => (
            <option key={v} value={v}>
              {v === "all" ? "All recurrence" : v}
            </option>
          ))}
        </select>
        <span className="toolbar-meta">
          {filtered.length} of {rows.length} rows
        </span>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Amount</th>
              <th>Recurrence</th>
              <th>Spent (linked)</th>
              <th>Remaining</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{r.amount}</td>
                <td>{r.recurrence}</td>
                <td>{r.spent_linked ?? 0}</td>
                <td>{r.remaining_after_expenses ?? "—"}</td>
                <td className="nowrap">{formatDateTime(r.created_at, "")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 ? <div className="panel muted">No rows match.</div> : null}
      </div>
    </div>
  );
}
