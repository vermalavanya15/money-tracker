import { categoryById } from "./categories";
import { dayKey, dayName, daysAgo, isSameDay, startOfDay, startOfWeek, timeBucket } from "./date";
import type { Budget, CategoryId, CurrencyCode, Expense, Insight } from "../types/expense";

function sumExpenses(expenses: Expense[]) {
  return expenses.reduce((total, expense) => total + expense.amount, 0);
}

function groupByCategory(expenses: Expense[]) {
  return expenses.reduce(
    (totals, expense) => {
      totals[expense.category] = (totals[expense.category] ?? 0) + expense.amount;
      return totals;
    },
    {} as Partial<Record<CategoryId, number>>,
  );
}

function mostSpentCategory(totals: Partial<Record<CategoryId, number>>) {
  return Object.entries(totals).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0] as
    | [CategoryId, number]
    | undefined;
}

function categoryShare(totals: Partial<Record<CategoryId, number>>, category: CategoryId) {
  const total = Object.values(totals).reduce((sum, value = 0) => sum + value, 0);
  return total ? (totals[category] ?? 0) / total : 0;
}

export function getTodayExpenses(expenses: Expense[]) {
  return expenses.filter((expense) => isSameDay(expense.timestamp, Date.now()));
}

export function getTodayTotal(expenses: Expense[]) {
  return sumExpenses(getTodayExpenses(expenses));
}

export function getTodayCategoryTotals(expenses: Expense[]) {
  return groupByCategory(getTodayExpenses(expenses));
}

function overspendingInsights(expenses: Expense[], currency: CurrencyCode): Insight[] {
  const todayByCategory = getTodayCategoryTotals(expenses);
  const recentExpenses = expenses.filter(
    (expense) => expense.timestamp >= daysAgo(7) && !isSameDay(expense.timestamp, Date.now()),
  );
  const recentByCategory = groupByCategory(recentExpenses);

  return Object.entries(todayByCategory).flatMap(([category, todayTotal]) => {
    const sevenDayAverage = (recentByCategory[category as CategoryId] ?? 0) / 7;
    const hasUsefulBaseline = sevenDayAverage >= 1;
    const isHigh = hasUsefulBaseline && todayTotal > sevenDayAverage * 1.5;

    if (!isHigh) return [];

    return {
      id: `overspend-${category}`,
      type: "warning",
      title: `${categoryById[category as CategoryId].label} is ahead of usual`,
      message: `Today is a bit heavier for ${categoryById[category as CategoryId].label.toLowerCase()} — ${formatCurrency(todayTotal, currency)} so far, versus your usual ${formatCurrency(sevenDayAverage, currency)} pace.`,
      priority: 100,
    } satisfies Insight;
  });
}

function budgetDriftInsight(expenses: Expense[], budget: Budget): Insight[] {
  if (!budget.monthlyLimit) return [];

  const dailyBudget = budget.monthlyLimit / 30;
  const totalsByDay = expenses.reduce(
    (totals, expense) => {
      const key = dayKey(expense.timestamp);
      totals[key] = (totals[key] ?? 0) + expense.amount;
      return totals;
    },
    {} as Record<string, number>,
  );

  // Check the current three-day streak, including today.
  const exceededThreeDays = [0, 1, 2].every((offset) => {
    const key = dayKey(startOfDay() - offset * 24 * 60 * 60 * 1000);
    return (totalsByDay[key] ?? 0) > dailyBudget;
  });

  if (!exceededThreeDays) return [];

  return [
    {
      id: "budget-drift",
      type: "warning",
      title: "Your budget pace is drifting",
      message: `You've been over your ${formatCurrency(dailyBudget, budget.currency)} daily pace for 3 days. A lighter day would help reset things.`,
      priority: 95,
    },
  ];
}

function dailyPaceInsight(expenses: Expense[], budget: Budget): Insight[] {
  if (!budget.monthlyLimit) return [];

  const todayTotal = getTodayTotal(expenses);
  const todayExpenses = getTodayExpenses(expenses);
  const dailyBudget = budget.monthlyLimit / 30;

  if (!todayExpenses.length) return [];

  if (todayTotal <= dailyBudget * 0.55) {
    return [
      {
        id: "mindful-day",
        type: "suggestion",
        title: "Nice and steady today",
        message: `You've been pretty mindful with spending today — just ${formatCurrency(todayTotal, budget.currency)} so far.`,
        priority: 35,
      },
    ];
  }

  if (todayTotal > dailyBudget * 1.2) {
    return [
      {
        id: "high-day",
        type: "suggestion",
        title: "Today is running warm",
        message: `Today's spending is a little above your usual daily pace. You're at ${formatCurrency(todayTotal, budget.currency)} so far.`,
        priority: 55,
      },
    ];
  }

  return [];
}

function weeklySummaryInsight(expenses: Expense[], currency: CurrencyCode): Insight[] {
  const weekExpenses = expenses.filter((expense) => expense.timestamp >= startOfWeek());
  if (!weekExpenses.length) return [];

  const weekTotal = sumExpenses(weekExpenses);
  const weeklyTotals = groupByCategory(weekExpenses);
  const topCategory = mostSpentCategory(weeklyTotals);
  if (!topCategory) return [];
  const label = categoryById[topCategory[0]].label.toLowerCase();
  const dominant = categoryShare(weeklyTotals, topCategory[0]) >= 0.45;

  return [
    {
      id: "weekly-summary",
      type: "insight",
      title: "This week so far",
      message: dominant
        ? `Looks like ${label} took the lead this week — ${formatCurrency(weekTotal, currency)} so far.`
        : `You're at ${formatCurrency(weekTotal, currency)} this week, spread across a few categories.`,
      priority: 30,
    },
  ];
}

function habitInsights(expenses: Expense[]): Insight[] {
  const counts = new Map<string, number>();
  const last30Days = expenses.filter((expense) => expense.timestamp >= daysAgo(30));

  for (const expense of last30Days) {
    const key = `${expense.category}-${timeBucket(expense.timestamp)}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const strongestPattern = [...counts.entries()]
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])[0];

  if (!strongestPattern) return [];

  const [key, count] = strongestPattern;
  const [category, bucket] = key.split("-") as [CategoryId, string];
  const label = categoryById[category].label.toLowerCase();

  return [
    {
      id: `habit-${key}`,
      type: "insight",
      title: "A habit is showing up",
      message: `You seem to reach for ${label} in the ${bucket} pretty often. It's happened ${count} times lately.`,
      priority: count >= 5 ? 80 : 70,
    },
  ];
}

function spendingDayInsight(expenses: Expense[], currency: CurrencyCode): Insight[] {
  const last30Days = expenses.filter((expense) => expense.timestamp >= daysAgo(30));
  const totalsByDay = new Map<number, number>();

  for (const expense of last30Days) {
    const day = new Date(expense.timestamp).getDay();
    totalsByDay.set(day, (totalsByDay.get(day) ?? 0) + expense.amount);
  }

  const strongestDay = [...totalsByDay.entries()].sort((a, b) => b[1] - a[1])[0];
  if (!strongestDay || strongestDay[1] <= 0) return [];

  const referenceDate = startOfDay() + (strongestDay[0] - new Date().getDay()) * 24 * 60 * 60 * 1000;

  return [
    {
      id: "spending-day",
      type: "insight",
      title: "Your busiest spending day",
      message: `${dayName(referenceDate)} tends to be your spendiest day — ${formatCurrency(strongestDay[1], currency)} recently.`,
      priority: 45,
    },
  ];
}

export function buildInsights(expenses: Expense[], budget: Budget): Insight[] {
  return [
    ...overspendingInsights(expenses, budget.currency),
    ...budgetDriftInsight(expenses, budget),
    ...habitInsights(expenses),
    ...dailyPaceInsight(expenses, budget),
    ...spendingDayInsight(expenses, budget.currency),
    ...weeklySummaryInsight(expenses, budget.currency),
  ]
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3);
}

export function getTrackingStreak(expenses: Expense[]) {
  const trackedDays = new Set(expenses.map((expense) => dayKey(expense.timestamp)));
  let streak = 0;

  // Count backwards from today until the first day with no logged expense.
  while (trackedDays.has(dayKey(startOfDay() - streak * 24 * 60 * 60 * 1000))) {
    streak += 1;
  }

  return streak;
}

export function formatCurrency(value: number, currency: CurrencyCode = "INR") {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}
