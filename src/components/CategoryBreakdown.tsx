import { categories } from "../lib/categories";
import { formatCurrency } from "../lib/insights";
import type { CategoryId, CurrencyCode } from "../types/expense";

type Props = {
  totals: Partial<Record<CategoryId, number>>;
  currency: CurrencyCode;
};

export function CategoryBreakdown({ totals, currency }: Props) {
  const total = Object.values(totals).reduce((sum, value = 0) => sum + value, 0);
  const activeCategories = categories.filter((category) => totals[category.id]);

  if (!activeCategories.length) {
    return (
      <div className="rounded-[24px] border border-dashed border-slate-300 p-5 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Start tracking — it only takes a few seconds. Tap + or use a quick add chip.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activeCategories.map(({ id, label, color, Icon }) => {
        const amount = totals[id] ?? 0;
        const width = total ? Math.max((amount / total) * 100, 8) : 0;

        return (
          <div key={id} className="rounded-[22px] bg-white p-4 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="grid h-9 w-9 place-items-center rounded-full text-white"
                  style={{ backgroundColor: color }}
                >
                  <Icon size={17} />
                </span>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
              </div>
              <span className="text-sm font-semibold text-slate-950 dark:text-white">
                {formatCurrency(amount, currency)}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${width}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
