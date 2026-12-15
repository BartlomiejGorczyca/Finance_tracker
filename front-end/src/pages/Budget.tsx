import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getTransactions } from "../lib/api";
import { loadBudgets, saveBudgets, upsertBudget } from "../lib/budgets";
import type { MonthlyBudget } from "../types";
import { useSettings } from "../context/SettingsContext";
import { useAuth } from "../context/AuthContext";
import { formatMonth, isValidMonth, monthOf, todayISO } from "../lib/format";
import CategoryBadge from "../components/ui/CategoryBadge";
import ProgressBar from "../components/ui/ProgressBar";

export default function Budget() {
  const { formatMoney } = useSettings();
  const { user } = useAuth();
  const userId = user?.id ?? 0;

  const [budgets, setBudgets] = useState<MonthlyBudget[]>(() =>
    loadBudgets(userId),
  );

  useEffect(() => {
    saveBudgets(userId, budgets);
  }, [budgets, userId]);

  const [month, setMonth] = useState(() => monthOf(todayISO())); // "YYYY-MM"
  const activateMonth = isValidMonth(month) ? month : monthOf(todayISO());
  const [year, monthNumber] = activateMonth.split("-").map(Number);

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60_000,
  });
  const transactions = useQuery({
    queryKey: ["transactions"],
    queryFn: getTransactions,
  });

  const [formCategory, setFormCategory] = useState("");
  const [limit, setLimit] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const expenseCategories = useMemo(
    () => (categories.data ?? []).filter((c) => c.type === "expense"),
    [categories.data],
  );

  const rows = useMemo(() => {
    const spent: Record<number, number> = {};
    for (const t of transactions.data ?? []) {
      if (t.category.type === "expense" && monthOf(t.date) === activateMonth) {
        spent[t.category.id] = (spent[t.category.id] ?? 0) + Number(t.amount);
      }
    }
    return budgets
      .filter((b) => b.year === year && b.month === monthNumber)
      .map((b) => ({
        budget: b,
        category: categories.data?.find((c) => c.id === b.categoryId),
        spent: spent[b.categoryId] ?? 0,
      }));
  }, [
    transactions.data,
    budgets,
    categories.data,
    activateMonth,
    year,
    monthNumber,
  ]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = Number(limit.replace(",", "."));
    if (!formCategory) return setFormError("Select a category.");
    if (!Number.isFinite(value) || value <= 0)
      return setFormError("The limit must be a number greater than 0.");
    setFormError(null);
    if (editingId !== null) {
      setBudgets((prev) =>
        prev.map((b) =>
          b.id === editingId
            ? {
                ...b,
                categoryId: Number(formCategory),
                year,
                month: monthNumber,
                limit: value,
              }
            : b,
        ),
      );
    } else {
      setBudgets((prev) =>
        upsertBudget(prev, {
          categoryId: Number(formCategory),
          year,
          month: monthNumber,
          limit: value,
        }),
      );
    }

    setEditingId(null);
    setFormCategory("");
    setLimit("");
  };

  const startEdit = (budget: MonthlyBudget) => {
    setEditingId(budget.id);
    setFormCategory(String(budget.categoryId));
    setLimit(String(budget.limit));
    setFormError(null);
  };

  const removeBudget = (id: number) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  };

  if (categories.isPending || transactions.isPending) {
    return <p className="p-6 text-slate-500">Loading…</p>;
  }
  if (categories.isError || transactions.isError) {
    return <p className="p-6 text-red-600">Failed to load data.</p>;
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">
          Budgets{" "}
          <span className="text-slate-400 font-normal">
            — {formatMonth(activateMonth)}
          </span>
        </h1>
        <input
          type="month"
          value={month}
          onChange={(e) => e.target.value && setMonth(e.target.value)}
          className="border border-slate-300 rounded px-2 py-1 text-sm"
        />
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-end gap-3"
      >
        <label className="text-sm text-slate-600">
          Category
          <select
            value={formCategory}
            onChange={(e) => setFormCategory(e.target.value)}
            className="mt-1 block border border-slate-300 rounded px-2 py-1"
          >
            <option value="">— select —</option>
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-600">
          Limit (PLN)
          <input
            type="text"
            inputMode="decimal"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="mt-1 block border border-slate-300 rounded px-2 py-1"
          />
        </label>
        <button
          type="submit"
          className="h-9 bg-slate-900 text-white rounded px-4"
        >
          {editingId === null ? "Set limit" : "Save"}
        </button>
        {editingId !== null && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setFormCategory("");
              setLimit("");
              setFormError(null);
            }}
            className="text-sm text-slate-500 underline"
          >
            Cancel
          </button>
        )}{" "}
        {formError && (
          <p className="w-full text-sm text-red-600">{formError}</p>
        )}
      </form>

      {rows.length === 0 && (
        <p className="text-slate-500">
          No budgets for this month — set the first one above.
        </p>
      )}

      <ul className="space-y-4">
        {rows.map(({ budget, category, spent }) => {
          const percent = Math.round((spent / budget.limit) * 100);
          return (
            <li
              key={budget.id}
              className="bg-white border border-slate-200 rounded-lg p-4 space-y-2"
            >
              <div className="flex justify-between text-sm">
                {category ? (
                  <CategoryBadge category={category} />
                ) : (
                  <span>Category #{budget.categoryId}</span>
                )}
                <span
                  className={
                    percent > 100
                      ? "text-red-600 font-semibold"
                      : "text-slate-600"
                  }
                >
                  {formatMoney(spent)} / {formatMoney(budget.limit)} ({percent}
                  %)
                </span>
              </div>
              <ProgressBar
                value={spent}
                max={budget.limit}
                color={category?.color}
              />
              <div className="flex justify-end gap-3 text-sm">
                <button
                  onClick={() => startEdit(budget)}
                  className="text-slate-500 hover:text-slate-900"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (window.confirm("Delete this budget?"))
                      removeBudget(budget.id);
                  }}
                  className="text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
