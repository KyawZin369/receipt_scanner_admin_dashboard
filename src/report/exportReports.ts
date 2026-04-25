import type { Worksheet } from "exceljs";
import type { ExpenseRow, IncomeRow, IncomeSummary } from "../types";
import { sumExpenseItems } from "../utils/money";

async function loadExcelJS() {
  const mod = await import("exceljs");
  return mod.default;
}

function stamp(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}_${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`;
}

function downloadBuffer(buffer: BlobPart, filename: string) {
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function styleHeaderRow(sheet: Worksheet, rowNumber: number) {
  const row = sheet.getRow(rowNumber);
  row.font = { bold: true };
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFEEF4FF" },
  };
}

export async function exportIncomeExcel(incomes: IncomeRow[]) {
  const ExcelJS = await loadExcelJS();
  const wb = new ExcelJS.Workbook();
  wb.creator = "Receipt Scanner Admin";
  const ws = wb.addWorksheet("Income", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  ws.columns = [
    { header: "Name", key: "name", width: 28 },
    { header: "Amount", key: "amount", width: 14 },
    { header: "Recurrence", key: "recurrence", width: 14 },
    { header: "Spent (linked)", key: "spent_linked", width: 16 },
    { header: "Remaining", key: "remaining", width: 16 },
    { header: "Description", key: "description", width: 36 },
    { header: "Created (UTC)", key: "created_at", width: 22 },
  ];

  for (const r of incomes) {
    ws.addRow({
      name: r.name,
      amount: r.amount,
      recurrence: r.recurrence,
      spent_linked: r.spent_linked ?? 0,
      remaining: r.remaining_after_expenses ?? "",
      description: r.description ?? "",
      created_at: r.created_at ?? "",
    });
  }
  styleHeaderRow(ws, 1);

  const buf = await wb.xlsx.writeBuffer();
  downloadBuffer(buf, `income-report-${stamp()}.xlsx`);
}

export async function exportExpensesExcel(expenses: ExpenseRow[]) {
  const ExcelJS = await loadExcelJS();
  const wb = new ExcelJS.Workbook();
  wb.creator = "Receipt Scanner Admin";

  const receipts = wb.addWorksheet("Receipts", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  receipts.columns = [
    { header: "Merchant", key: "merchant", width: 28 },
    { header: "Date", key: "date", width: 14 },
    { header: "Currency", key: "currency", width: 10 },
    { header: "Line total", key: "total", width: 14 },
    { header: "Mart", key: "mart", width: 20 },
    { header: "Linked income id", key: "lid", width: 22 },
    { header: "Linked amount", key: "lamt", width: 14 },
  ];
  for (const r of expenses) {
    receipts.addRow({
      merchant: r.merchant ?? "",
      date: r.date ?? "",
      currency: r.currency ?? "",
      total: sumExpenseItems(r.items),
      mart: r.mart_name ?? "",
      lid: r.linked_income_id ?? "",
      lamt: r.linked_income_amount ?? "",
    });
  }
  styleHeaderRow(receipts, 1);

  const lines = wb.addWorksheet("Line items", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  lines.columns = [
    { header: "Merchant", key: "merchant", width: 24 },
    { header: "Date", key: "date", width: 14 },
    { header: "Product", key: "product", width: 36 },
    { header: "Price", key: "price", width: 14 },
    { header: "Needs review", key: "nr", width: 12 },
  ];
  for (const r of expenses) {
    const m = r.merchant ?? "";
    const d = r.date ?? "";
    for (const it of r.items ?? []) {
      lines.addRow({
        merchant: m,
        date: d,
        product: it.product ?? "",
        price: it.price ?? "",
        nr: it.needs_review ? "Yes" : "No",
      });
    }
  }
  styleHeaderRow(lines, 1);

  const buf = await wb.xlsx.writeBuffer();
  downloadBuffer(buf, `expenses-report-${stamp()}.xlsx`);
}

export async function exportFullReportExcel(
  summary: IncomeSummary,
  incomes: IncomeRow[],
  expenses: ExpenseRow[],
) {
  const ExcelJS = await loadExcelJS();
  const wb = new ExcelJS.Workbook();
  wb.creator = "Receipt Scanner Admin";

  const sumSheet = wb.addWorksheet("Summary", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  sumSheet.columns = [
    { header: "Metric", key: "k", width: 36 },
    { header: "Value", key: "v", width: 20 },
  ];
  const rows: { k: string; v: string | number }[] = [
    { k: "Income entries", v: summary.count },
    { k: "Total recorded income", v: summary.total_all },
    { k: "Monthly recurring", v: summary.monthly_recurring },
    { k: "Weekly recurring", v: summary.weekly_recurring },
    { k: "Yearly recurring", v: summary.yearly_recurring },
    { k: "Total spent (linked)", v: summary.total_spent_linked ?? 0 },
    { k: "Remaining across incomes", v: summary.remaining_across_incomes ?? 0 },
    { k: "Expense receipts exported", v: expenses.length },
  ];
  for (const r of rows) sumSheet.addRow(r);
  styleHeaderRow(sumSheet, 1);

  const inc = wb.addWorksheet("Income", { views: [{ state: "frozen", ySplit: 1 }] });
  inc.columns = [
    { header: "Name", key: "name", width: 28 },
    { header: "Amount", key: "amount", width: 14 },
    { header: "Recurrence", key: "recurrence", width: 14 },
    { header: "Spent (linked)", key: "spent_linked", width: 16 },
    { header: "Remaining", key: "remaining", width: 16 },
    { header: "Description", key: "description", width: 36 },
    { header: "Created (UTC)", key: "created_at", width: 22 },
  ];
  for (const r of incomes) {
    inc.addRow({
      name: r.name,
      amount: r.amount,
      recurrence: r.recurrence,
      spent_linked: r.spent_linked ?? 0,
      remaining: r.remaining_after_expenses ?? "",
      description: r.description ?? "",
      created_at: r.created_at ?? "",
    });
  }
  styleHeaderRow(inc, 1);

  const rec = wb.addWorksheet("Receipts", { views: [{ state: "frozen", ySplit: 1 }] });
  rec.columns = [
    { header: "Merchant", key: "merchant", width: 28 },
    { header: "Date", key: "date", width: 14 },
    { header: "Currency", key: "currency", width: 10 },
    { header: "Line total", key: "total", width: 14 },
    { header: "Mart", key: "mart", width: 20 },
    { header: "Linked income id", key: "lid", width: 22 },
    { header: "Linked amount", key: "lamt", width: 14 },
  ];
  for (const r of expenses) {
    rec.addRow({
      merchant: r.merchant ?? "",
      date: r.date ?? "",
      currency: r.currency ?? "",
      total: sumExpenseItems(r.items),
      mart: r.mart_name ?? "",
      lid: r.linked_income_id ?? "",
      lamt: r.linked_income_amount ?? "",
    });
  }
  styleHeaderRow(rec, 1);

  const line = wb.addWorksheet("Line items", { views: [{ state: "frozen", ySplit: 1 }] });
  line.columns = [
    { header: "Merchant", key: "merchant", width: 24 },
    { header: "Date", key: "date", width: 14 },
    { header: "Product", key: "product", width: 36 },
    { header: "Price", key: "price", width: 14 },
    { header: "Needs review", key: "nr", width: 12 },
  ];
  for (const r of expenses) {
    const m = r.merchant ?? "";
    const d = r.date ?? "";
    for (const it of r.items ?? []) {
      line.addRow({
        merchant: m,
        date: d,
        product: it.product ?? "",
        price: it.price ?? "",
        nr: it.needs_review ? "Yes" : "No",
      });
    }
  }
  styleHeaderRow(line, 1);

  const buf = await wb.xlsx.writeBuffer();
  downloadBuffer(buf, `full-report-${stamp()}.xlsx`);
}
