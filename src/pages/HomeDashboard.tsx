import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import { api } from "../api/client";
import type { ExpenseRow, IncomeRow, IncomeSummary } from "../types";
import { parseAmount, sumExpenseItems } from "../utils/money";
import { monthKeyFromDate } from "../utils/date";

const COLORS = ["#1B6EF3", "#48A4F8", "#34C38F", "#F1B44C", "#F46A6A", "#8892B0"];

export function HomeDashboard() {
  const [summary, setSummary] = useState<IncomeSummary | null>(null);
  const [incomes, setIncomes] = useState<IncomeRow[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setErr(null);
      setLoading(true);
      try {
        const [sRes, iRes, eRes] = await Promise.all([
          api.get<IncomeSummary>("/incomes/summary"),
          api.get<{ incomes: IncomeRow[] }>("/incomes"),
          api.get<{ expenses: ExpenseRow[] }>("/expenses"),
        ]);
        if (cancelled) return;
        setSummary(sRes.data);
        setIncomes(iRes.data.incomes ?? []);
        setExpenses(eRes.data.expenses ?? []);
      } catch (e: unknown) {
        if (!cancelled) {
          setErr(
            e && typeof e === "object" && "message" in e
              ? String((e as Error).message)
              : "Failed to load dashboard",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const expenseByMonth = useMemo(() => {
    const map = new Map<string, { month: string; total: number; count: number }>();
    for (const row of expenses) {
      const key = monthKeyFromDate(row.date);
      const t = sumExpenseItems(row.items);
      const cur = map.get(key) ?? { month: key, total: 0, count: 0 };
      cur.total += t;
      cur.count += 1;
      map.set(key, cur);
    }
    return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
  }, [expenses]);

  const incomeSlices = useMemo(
    () =>
      incomes.map((r) => ({
        name: r.name || "Unnamed",
        value: Math.max(0, parseAmount(r.amount)),
      })),
    [incomes],
  );

  const pieData = useMemo(
    () => incomeSlices.filter((s) => s.value > 0),
    [incomeSlices],
  );

  const totalExpenseApprox = useMemo(
    () => expenses.reduce((a, r) => a + sumExpenseItems(r.items), 0),
    [expenses],
  );

  if (loading) {
    return <div className="panel muted">Loading analytics…</div>;
  }
  if (err) {
    return <div className="panel error">{err}</div>;
  }

  return (
    <div className="stack">
      <div className="kpi-grid">
        <div className="kpi">
          <div className="kpi-label">Income entries</div>
          <div className="kpi-value">{summary?.count ?? 0}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Total recorded income</div>
          <div className="kpi-value">{fmt(summary?.total_all)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Linked from expenses</div>
          <div className="kpi-value">{fmt(summary?.total_spent_linked)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Expense receipts</div>
          <div className="kpi-value">{expenses.length}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Sum of receipt line totals</div>
          <div className="kpi-value">{fmt(totalExpenseApprox)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Remaining after expenses</div>
          <div className="kpi-value">{fmt(summary?.remaining_across_incomes)}</div>
        </div>
      </div>

      <div className="charts-grid">
        <section className="panel">
          <h2 className="panel-title">Expenses by month</h2>
          <p className="panel-desc">Receipt totals summed by receipt date (YYYY-MM).</p>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={expenseByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4eaf8" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" name="Total amount" fill="#1B6EF3" radius={[6, 6, 0, 0]} />
                <Bar dataKey="count" name="Receipt count" fill="#48A4F8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title">Income mix</h2>
          <p className="panel-desc">Share of recorded income by entry name.</p>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(props: { name?: string; percent?: number }) =>
                    `${props.name ?? ""} (${((props.percent ?? 0) * 100).toFixed(0)}%)`
                  }
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}

function fmt(n: number | undefined) {
  if (n == null || Number.isNaN(n)) return "—";
  if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
  return n.toFixed(2);
}
