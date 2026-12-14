import type { MonthlyBudget } from "../types";

// Klucz per użytkownik — localStorage jest wspólny dla przeglądarki,
// więc bez id w kluczu każdy widziałby te same budżety.
const keyFor = (userId: number) => `ft-budgets:${userId}`;

export function loadBudgets(userId: number): MonthlyBudget[] {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as MonthlyBudget[]) : [];
  } catch {
    return []; // zepsuty JSON → traktujemy jak brak danych
  }
}

export function saveBudgets(userId: number, budgets: MonthlyBudget[]) {
  localStorage.setItem(keyFor(userId), JSON.stringify(budgets));
}

// Jeden budżet na kategorię i miesiąc: nadpisz limit albo dodaj nowy.
export function upsertBudget(
  budgets: MonthlyBudget[],
  data: Omit<MonthlyBudget, "id">,
): MonthlyBudget[] {
  const existing = budgets.find(
    (b) =>
      b.categoryId === data.categoryId &&
      b.year === data.year &&
      b.month === data.month,
  );

  if (existing) {
    return budgets.map((b) =>
      b.id === existing.id ? { ...b, limit: data.limit } : b,
    );
  }

  const nextId = Math.max(0, ...budgets.map((b) => b.id)) + 1;
  return [...budgets, { id: nextId, ...data }];
}
