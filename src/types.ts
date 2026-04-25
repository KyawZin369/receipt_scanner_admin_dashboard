export type UserOut = {
  id: string;
  username: string;
  email: string;
};

export type IncomeRow = {
  id: string;
  name: string;
  amount: string;
  recurrence: string;
  description: string;
  created_at: string;
  spent_linked?: number;
  remaining_after_expenses?: number;
};

export type IncomeSummary = {
  count: number;
  total_all: number;
  monthly_recurring: number;
  weekly_recurring: number;
  yearly_recurring: number;
  total_spent_linked?: number;
  remaining_across_incomes?: number;
};

export type ExpenseItem = {
  product: string;
  price: string;
  price_with_currency?: string;
  needs_review?: boolean;
};

export type ExpenseRow = {
  merchant?: string;
  date?: string;
  currency?: string;
  items?: ExpenseItem[];
  subtotal?: string;
  tax?: string;
  image_url?: string;
  mart_id?: string;
  mart_name?: string;
  linked_income_id?: string;
  linked_income_amount?: string;
};
