import { X } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { categories } from "../lib/categories";
import { getCurrencySymbol } from "../lib/currency";
import type { CategoryId, CurrencyCode } from "../types/expense";

type Props = {
  isOpen: boolean;
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (amount: number, category: CategoryId) => Promise<void>;
};

export function AddExpenseModal({ isOpen, currency, onClose, onSave }: Props) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<CategoryId>("food");
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setAmount("");
      setCategory("food");
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;

    setIsSaving(true);
    await onSave(numericAmount, category);
    setIsSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end bg-slate-950/30 px-3 pb-3 backdrop-blur-sm sm:items-center sm:justify-center">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-[28px] bg-white p-5 shadow-quiet dark:bg-slate-900"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Add spend</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Amount, category, done.</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
          >
            <X size={18} />
          </button>
        </div>

        <label className="block">
          <span className="sr-only">Amount</span>
          <div className="flex items-center rounded-3xl bg-slate-100 px-5 py-4 dark:bg-slate-800">
            <span className="text-2xl font-semibold text-slate-400">{getCurrencySymbol(currency)}</span>
            <input
              ref={inputRef}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0"
              className="ml-2 w-full bg-transparent text-4xl font-semibold text-slate-950 outline-none placeholder:text-slate-300 dark:text-white dark:placeholder:text-slate-600"
            />
          </div>
        </label>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {categories.map(({ id, label, Icon }) => {
            const selected = category === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setCategory(id)}
                className={`flex h-20 flex-col items-center justify-center gap-2 rounded-2xl border text-sm font-medium transition ${
                  selected
                    ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                    : "border-transparent bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <Icon size={20} />
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="mt-5 h-14 w-full rounded-2xl bg-emerald-400 text-base font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving" : "Save expense"}
        </button>
      </form>
    </div>
  );
}
