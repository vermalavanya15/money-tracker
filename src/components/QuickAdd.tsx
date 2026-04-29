import { categories, categoryById } from "../lib/categories";
import { formatCurrency } from "../lib/insights";
import type { CategoryId, CurrencyCode } from "../types/expense";

const quickActions: { amount: number; category: CategoryId }[] = [
  { amount: 50, category: "food" },
  { amount: 100, category: "travel" },
  { amount: 200, category: "shopping" },
  { amount: 50, category: "college" },
];

type Props = {
  currency: CurrencyCode;
  onAdd: (amount: number, category: CategoryId) => Promise<void>;
};

export function QuickAdd({ currency, onAdd }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {quickActions.map(({ amount, category }) => {
        const { Icon, color } = categoryById[category];
        return (
          <button
            key={`${amount}-${category}`}
            type="button"
            onClick={() => onAdd(amount, category)}
            className="flex shrink-0 items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-100 active:scale-[0.98] dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span
              className="grid h-7 w-7 place-items-center rounded-full text-white"
              style={{ backgroundColor: color }}
            >
              <Icon size={15} />
            </span>
            +{formatCurrency(amount, currency)} {categoryById[category].label}
          </button>
        );
      })}
      <span className="sr-only">{categories.length} categories available</span>
    </div>
  );
}
