import { AlertTriangle, Lightbulb, Sparkles } from "lucide-react";
import type { Insight, InsightType } from "../types/expense";

const insightStyles: Record<InsightType, string> = {
  warning: "bg-rose-50 text-rose-900 ring-rose-100 dark:bg-rose-400/10 dark:text-rose-100 dark:ring-rose-400/20",
  insight: "bg-sky-50 text-sky-900 ring-sky-100 dark:bg-sky-400/10 dark:text-sky-100 dark:ring-sky-400/20",
  suggestion:
    "bg-amber-50 text-amber-900 ring-amber-100 dark:bg-amber-400/10 dark:text-amber-100 dark:ring-amber-400/20",
};

const icons = {
  warning: AlertTriangle,
  insight: Sparkles,
  suggestion: Lightbulb,
};

type Props = {
  insights: Insight[];
};

export function InsightList({ insights }: Props) {
  if (!insights.length) {
    return (
      <div className="rounded-[24px] bg-white p-5 text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">
        Start tracking — it only takes a few seconds.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {insights.map((insight) => {
        const Icon = icons[insight.type];
        return (
          <article
            key={insight.id}
            className={`animate-fade-in rounded-[24px] p-4 ring-1 transition duration-200 hover:-translate-y-0.5 active:scale-[0.99] ${insightStyles[insight.type]}`}
          >
            <div className="flex gap-3">
              <Icon className="mt-0.5 shrink-0" size={18} />
              <div>
                <h3 className="text-sm font-semibold">{insight.title}</h3>
                <p className="mt-1 text-sm opacity-80">{insight.message}</p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
