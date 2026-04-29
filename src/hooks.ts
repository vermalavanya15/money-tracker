import { useEffect, useMemo, useState } from "react";
import {
  addExpenseToFirestore,
  fetchExpensesFromFirestore,
  hasFirebaseConfig,
  saveBudgetToFirestore,
} from "./lib/firebase";
import {
  buildInsights,
  getTodayCategoryTotals,
  getTodayTotal,
  getTrackingStreak,
} from "./lib/insights";
import {
  loadLocalBudget,
  loadLocalExpenses,
  saveLocalBudget,
  saveLocalExpenses,
} from "./lib/storage";
import type { Budget, CategoryId, Expense } from "./types/expense";

export function useMoneyTracker() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadLocalExpenses());
  const [budget, setBudgetState] = useState<Budget>(() => loadLocalBudget());
  const [isSyncing, setIsSyncing] = useState(hasFirebaseConfig);

  useEffect(() => {
    if (!hasFirebaseConfig) return;

    fetchExpensesFromFirestore()
      .then((remoteExpenses) => {
        if (remoteExpenses.length) {
          setExpenses(remoteExpenses);
          saveLocalExpenses(remoteExpenses);
        }
      })
      .finally(() => setIsSyncing(false));
  }, []);

  const addExpense = async (amount: number, category: CategoryId) => {
    const expense: Expense = {
      id: crypto.randomUUID(),
      amount,
      category,
      timestamp: Date.now(),
    };

    const nextExpenses = [expense, ...expenses];
    setExpenses(nextExpenses);
    saveLocalExpenses(nextExpenses);

    // Firebase writes happen after the optimistic UI update to keep logging instant.
    if (hasFirebaseConfig) {
      await addExpenseToFirestore({
        amount: expense.amount,
        category: expense.category,
        timestamp: expense.timestamp,
      });
    }
  };

  const setBudget = async (monthlyLimit: number) => {
    const nextBudget = { ...budget, monthlyLimit };
    setBudgetState(nextBudget);
    saveLocalBudget(nextBudget);

    if (hasFirebaseConfig) {
      await saveBudgetToFirestore(nextBudget);
    }
  };

  const setCurrency = async (currency: Budget["currency"]) => {
    const nextBudget = { ...budget, currency };
    setBudgetState(nextBudget);
    saveLocalBudget(nextBudget);

    if (hasFirebaseConfig) {
      await saveBudgetToFirestore(nextBudget);
    }
  };

  return {
    expenses,
    budget,
    addExpense,
    setBudget,
    setCurrency,
    isSyncing,
    todayTotal: useMemo(() => getTodayTotal(expenses), [expenses]),
    todayCategoryTotals: useMemo(() => getTodayCategoryTotals(expenses), [expenses]),
    insights: useMemo(() => buildInsights(expenses, budget), [expenses, budget]),
    trackingStreak: useMemo(() => getTrackingStreak(expenses), [expenses]),
  };
}
