import type { Budget, CategoryId, Expense } from "../types/expense";

const expensesKey = "pulse-money-expenses";
const budgetKey = "pulse-money-budget";

export function loadLocalExpenses(): Expense[] {
  const raw = localStorage.getItem(expensesKey);
  if (!raw) return [];

  try {
    return (JSON.parse(raw) as Expense[]).map(normalizeExpense);
  } catch {
    return [];
  }
}

export function saveLocalExpenses(expenses: Expense[]) {
  localStorage.setItem(expensesKey, JSON.stringify(expenses));
}

export function loadLocalBudget(): Budget {
  const raw = localStorage.getItem(budgetKey);
  if (!raw) return { monthlyLimit: 15000, currency: "INR" };

  try {
    return { monthlyLimit: 15000, currency: "INR", ...(JSON.parse(raw) as Partial<Budget>) };
  } catch {
    return { monthlyLimit: 15000, currency: "INR" };
  }
}

export function saveLocalBudget(budget: Budget) {
  localStorage.setItem(budgetKey, JSON.stringify(budget));
}

function normalizeExpense(expense: Expense): Expense {
  return {
    ...expense,
    category: normalizeCategory(expense.category),
  };
}

function normalizeCategory(category: string): CategoryId {
  if (category === "food" || category === "travel" || category === "shopping" || category === "college") {
    return category;
  }

  return "misc";
}
