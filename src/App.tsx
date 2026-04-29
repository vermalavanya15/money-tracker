import { Flame, Moon, Plus, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { AddExpenseModal } from "./components/AddExpenseModal";
import { BudgetSetting } from "./components/BudgetSetting";
import { CategoryBreakdown } from "./components/CategoryBreakdown";
import { InsightList } from "./components/InsightList";
import { QuickAdd } from "./components/QuickAdd";
import { formatCurrency } from "./lib/insights";
import { useMoneyTracker } from "./hooks";

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => localStorage.getItem("pulse-theme") === "dark");
  const tracker = useMoneyTracker();
  const currency = tracker.budget.currency;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("pulse-theme", isDark ? "dark" : "light");
  }, [isDark]);

  const addExpenseToBackend = async (amount: number, category: string) => {
  await fetch("http://localhost:5001/add", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ category, amount }),
  });

  // OPTIONAL: you can still call tracker to update UI
  tracker.addExpense(amount, category);
};

  return (
    <main className="min-h-screen bg-mist text-slate-950 transition dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-28 pt-5">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Pulse Money</p>
            <h1 className="text-2xl font-semibold tracking-normal">Today</h1>
          </div>
          <button
            type="button"
            aria-label="Toggle theme"
            onClick={() => setIsDark((value) => !value)}
            className="grid h-11 w-11 place-items-center rounded-full bg-white text-slate-700 transition hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </header>

        <section className="mb-6 rounded-[32px] bg-slate-950 p-6 text-white dark:bg-white dark:text-slate-950">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium opacity-60">Spent today</p>
              <p
                key={`${currency}-${tracker.todayTotal}`}
                className="animate-number-pop mt-2 text-5xl font-semibold tracking-normal"
              >
                {formatCurrency(tracker.todayTotal, currency)}
              </p>
            </div>
            {tracker.isSyncing && (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium dark:bg-slate-950/10">
                Syncing
              </span>
            )}
          </div>
        </section>

        <section className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Quick add</h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">One tap</span>
          </div>
          <QuickAdd currency={currency} onAdd={addExpenseToBackend} />
        </section>

        <section className="mb-6 flex items-center gap-3 rounded-[24px] bg-white p-4 dark:bg-slate-900">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
            <Flame size={19} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-950 dark:text-white">
              You've tracked expenses for {tracker.trackingStreak} days in a row
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Small daily logging beats perfect tracking.
            </p>
          </div>
        </section>

        <section className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Breakdown</h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Simple view</span>
          </div>
          <CategoryBreakdown totals={tracker.todayCategoryTotals} currency={currency} />
        </section>

        <section className="mb-6">
          <h2 className="mb-3 text-base font-semibold">Signals</h2>
          <InsightList insights={tracker.insights} />
        </section>

        <BudgetSetting
          monthlyLimit={tracker.budget.monthlyLimit}
          currency={currency}
          onBudgetSave={tracker.setBudget}
          onCurrencySave={tracker.setCurrency}
        />
      </div>

      <button
        type="button"
        aria-label="Add expense"
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 left-1/2 grid h-16 w-16 -translate-x-1/2 place-items-center rounded-full bg-emerald-400 text-slate-950 shadow-quiet transition hover:scale-105 hover:bg-emerald-300"
      >
        <Plus size={28} />
      </button>

      <AddExpenseModal
        isOpen={isModalOpen}
        currency={currency}
        onClose={() => setIsModalOpen(false)}
        onSave={addExpenseToBackend}
      />
    </main>
  );
}
