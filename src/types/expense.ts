export type CategoryId = "food" | "travel" | "shopping" | "college" | "misc";

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

export type Expense = {
  id: string;
  amount: number;
  category: CategoryId;
  timestamp: number;
};

export type Budget = {
  monthlyLimit: number;
  currency: CurrencyCode;
};

export type InsightType = "warning" | "insight" | "suggestion";

export type Insight = {
  id: string;
  type: InsightType;
  title: string;
  message: string;
  priority: number;
};
