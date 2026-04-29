import { WalletCards } from "lucide-react";
import { FormEvent, useState } from "react";
import { currencies } from "../lib/currency";
import { formatCurrency } from "../lib/insights";
import type { CurrencyCode } from "../types/expense";

type Props = {
  monthlyLimit: number;
  currency: CurrencyCode;
  onBudgetSave: (monthlyLimit: number) => Promise<void>;
  onCurrencySave: (currency: CurrencyCode) => Promise<void>;
};

export function BudgetSetting({ monthlyLimit, currency, onBudgetSave, onCurrencySave }: Props) {
  const [value, setValue] = useState(String(monthlyLimit));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const numericValue = Number(value);
    if (numericValue > 0) await onBudgetSave(numericValue);
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-[24px] border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
          <WalletCards size={19} />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-950 dark:text-white">Monthly budget</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daily pace: {formatCurrency(monthlyLimit / 30, currency)}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          type="number"
          min="1"
          className="min-w-0 flex-1 rounded-2xl bg-slate-100 px-4 text-sm font-medium text-slate-950 outline-none focus:ring-2 focus:ring-emerald-300 dark:bg-slate-800 dark:text-white"
          aria-label="Monthly budget"
        />
        <button
          type="submit"
          className="rounded-2xl bg-slate-950 px-4 text-sm font-semibold text-white dark:bg-white dark:text-slate-950"
        >
          Set
        </button>
      </div>
      <select
        value={currency}
        onChange={(event) => onCurrencySave(event.target.value as CurrencyCode)}
        className="mt-2 h-11 w-full rounded-2xl bg-slate-100 px-4 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-300 dark:bg-slate-800 dark:text-slate-200"
        aria-label="Currency"
      >
        {currencies.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </form>
  );
}
