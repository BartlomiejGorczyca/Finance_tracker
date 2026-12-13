import type { MonthlyBudget } from "../types";
import { monthOf, todayISO } from "./format";

const KEY = "ft-budgets";

function seedBudgets(): MonthlyBudget[] {
  const [year, month] = monthOf(todayISO()).split("-").map(Number);
  return [
    { id: 1, categoryId: 1, year, month, limit: 1000 },
    { id: 2, categoryId: 4, year, month, limit: 80 },
  ];
}

export function loadBudgets(): MonthlyBudget[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MonthlyBudget[]) : seedBudgets();
  } catch {
    return seedBudgets();
  }
}

export function saveBudgets(budgets: MonthlyBudget[]) {
  localStorage.setItem(KEY, JSON.stringify(budgets));
}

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
