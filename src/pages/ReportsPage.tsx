import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import {
  exportExpensesExcel,
  exportFullReportExcel,
  exportIncomeExcel,
} from "../report/exportReports";
import type { ExpenseRow, IncomeRow, IncomeSummary } from "../types";

export function ReportsPage() {
  const [summary, setSummary] = useState<IncomeSummary | null>(null);
  const [incomes, setIncomes] = useState<IncomeRow[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setErr(null);
    setLoading(true);
    try {
      const [sRes, iRes, eRes] = await Promise.all([
        api.get<IncomeSummary>("/incomes/summary"),
        api.get<{ incomes: IncomeRow[] }>("/incomes"),
        api.get<{ expenses: ExpenseRow[] }>("/expenses"),
      ]);
      setSummary(sRes.data ?? null);
      setIncomes(iRes.data?.incomes ?? []);
      setExpenses(eRes.data?.expenses ?? []);
    } catch {
      setErr("Could not load data for reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function runExport(
    key: string,
    fn: () => Promise<void>,
  ) {
    setExporting(key);
    try {
      await fn();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Export failed.");
    } finally {
      setExporting(null);
    }
  }

  if (loading) {
    return <div className="panel muted">Loading report data…</div>;
  }
  if (err && !summary) {
    return (
      <div className="stack">
        <div className="panel error">{err}</div>
        <button type="button" className="btn btn-primary" onClick={() => void load()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="stack">
      <section className="panel">
        <h2 className="panel-title">Reports</h2>
        <p className="panel-desc">
          Download spreadsheets built with{" "}
          <strong>ExcelJS</strong> (.xlsx). Data matches your signed-in account.
        </p>
        {err ? <div className="login-error" style={{ marginBottom: 12 }}>{err}</div> : null}
        <div className="report-actions">
          <button
            type="button"
            className="btn btn-primary"
            disabled={!!exporting}
            onClick={() =>
              void runExport("income", () => exportIncomeExcel(incomes))
            }
          >
            {exporting === "income" ? "Building…" : "Export income (.xlsx)"}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!!exporting}
            onClick={() =>
              void runExport("expenses", () => exportExpensesExcel(expenses))
            }
          >
            {exporting === "expenses" ? "Building…" : "Export expenses (.xlsx)"}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!!exporting || !summary}
            onClick={() =>
              void runExport("full", () =>
                exportFullReportExcel(summary!, incomes, expenses),
              )
            }
          >
            {exporting === "full" ? "Building…" : "Export full report (.xlsx)"}
          </button>
        </div>
        <p className="panel-desc" style={{ marginTop: 16, marginBottom: 0 }}>
          <strong>Full report</strong> includes sheets: Summary, Income, Receipts, Line
          items. <strong>Expenses</strong> export includes Receipts and Line items sheets.
        </p>
      </section>

      <section className="panel">
        <h3 className="panel-title">Snapshot</h3>
        <ul className="report-snapshot">
          <li>Income rows: {incomes.length}</li>
          <li>Expense receipts: {expenses.length}</li>
          <li>Total recorded income: {summary?.total_all ?? "—"}</li>
          <li>Linked spend (incomes): {summary?.total_spent_linked ?? "—"}</li>
        </ul>
      </section>
    </div>
  );
}
