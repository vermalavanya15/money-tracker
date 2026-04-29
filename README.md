# Pulse Money

Minimal mobile-first expense tracker with rule-based behavioral insights.

## Project Structure

```text
src/
  components/
    AddExpenseModal.tsx
    BudgetSetting.tsx
    CategoryBreakdown.tsx
    InsightList.tsx
  lib/
    categories.ts
    date.ts
    firebase.ts
    insights.ts
    storage.ts
  types/
    expense.ts
  App.tsx
  hooks.ts
  main.tsx
  styles.css
```

## Firebase Schema

```text
users/{userId}
  expenses/{expenseId}
    amount: number
    category: "food" | "travel" | "shopping" | "coffee" | "bills" | "other"
    timestamp: number
    createdAt: serverTimestamp

  settings/budget
    monthlyLimit: number
```

Add Firebase values to `.env` using `.env.example` as the template. Without credentials, the app uses local storage so the interface remains fast to test.

## Run

```bash
npm install
npm run dev
```

## Insight Rules

- Overspending: today’s category total is compared with the previous 7-day average. If it is above 1.5x, a warning appears.
- Budget drift: monthly budget is converted into a daily pace. Three consecutive days above that pace triggers a warning.
- Habit detection: repeated category and time-of-day patterns in the last 30 days produce a small insight.
