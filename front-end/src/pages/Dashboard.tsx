import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getTransactions, getCategories } from "../lib/api";
import { useSettings } from "../context/SettingsContext";
import { formatMonth, monthOf, todayISO } from "../lib/format";
import StatCard from "../components/ui/StatCard";
import ProgressBar from "../components/ui/ProgressBar";
import CategoryBadge from "../components/ui/CategoryBadge";
import { useAuth } from "../context/AuthContext";
import { loadBudgets } from "../lib/budgets";

const shortMonth = (value: string) =>
  new Intl.DateTimeFormat("en-GB", { month: "short" }).format(
    new Date(`${value}-01T00:00:00`),
  );

export default function Dashboard() {
  const { formatMoney } = useSettings();
  const { user } = useAuth();
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["transactions"],
    queryFn: getTransactions,
  });
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const months = useMemo(
    () =>
      Array.from(new Set((data ?? []).map((t) => monthOf(t.date))))
        .sort()
        .reverse(),
    [data],
  );
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  const month = pickedMonth ?? months[0] ?? monthOf(todayISO());

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCategory: Record<
      number,
      { id: number; name: string; color: string; total: number }
    > = {};

    for (const t of data ?? []) {
      if (monthOf(t.date) !== month) continue;
      const value = Number(t.amount);
      if (t.category.type === "income") {
        income += value;
      } else {
        expense += value;
        byCategory[t.category.id] ??= {
          id: t.category.id,
          name: t.category.name,
          color: t.category.color,
          total: 0,
        };
        byCategory[t.category.id].total += value;
      }
    }

    const categories = Object.values(byCategory).sort(
      (a, b) => b.total - a.total,
    );
    return { income, expense, balance: income - expense, categories };
  }, [data, month]);

  const trend = useMemo(() => {
    const byMonth: Record<
      string,
      { month: string; income: number; expense: number }
    > = {};

    for (const t of data ?? []) {
      const m = monthOf(t.date);
      byMonth[m] ??= { month: m, income: 0, expense: 0 };
      if (t.category.type === "income") byMonth[m].income += Number(t.amount);
      else byMonth[m].expense += Number(t.amount);
    }

    return Object.values(byMonth)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  }, [data]);

  const budgets = useMemo(() => loadBudgets(user?.id ?? 0), [user?.id]);

  const budgetRows = useMemo(() => {
    const [year, monthNumber] = month.split("-").map(Number);
    return budgets
      .filter((b) => b.year === year && b.month === monthNumber)
      .map((b) => {
        const spent =
          summary.categories.find((c) => c.id === b.categoryId)?.total ?? 0;
        const category = categories.data?.find((c) => c.id === b.categoryId);
        const percent = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
        return { budget: b, spent, category, percent };
      });
  }, [budgets, month, summary.categories, categories.data]);

  if (isPending) return <p className="p-6 text-slate-500">Loading…</p>;
  if (isError)
    return (
      <p className="p-6 text-red-600">Failed to load data: {error.message}</p>
    );

  const max = Math.max(...summary.categories.map((c) => c.total), 1);

  return (
    <div className="p-6 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <select
          value={month}
          onChange={(e) => setPickedMonth(e.target.value)}
          className="border border-slate-300 rounded px-2 py-1 text-sm"
        >
          {months.map((m) => (
            <option key={m} value={m}>
              {formatMonth(m)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Income"
          value={formatMoney(summary.income)}
          tone="positive"
        />
        <StatCard
          label="Expenses"
          value={formatMoney(summary.expense)}
          tone="negative"
        />
        <StatCard
          label="Balance"
          value={formatMoney(summary.balance)}
          tone={summary.balance >= 0 ? "neutral" : "negative"}
        />
      </div>
      {budgetRows.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
          <h2 className="font-semibold text-slate-800">Budgets</h2>
          {budgetRows.map(({ budget, category, spent, percent }) => (
            <div key={budget.id} className="space-y-1">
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
                  {formatMoney(spent)} of {formatMoney(budget.limit)} ({percent}
                  %){percent > 100 ? " — over budget" : ""}
                </span>
              </div>
              <ProgressBar
                value={spent}
                max={budget.limit}
                color={category?.color}
              />
            </div>
          ))}
        </section>
      )}
      <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <h2 className="font-semibold text-slate-800">Expenses by category</h2>
        {summary.categories.length === 0 && (
          <p className="text-slate-500 text-sm">No expenses this month.</p>
        )}
        {summary.categories.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <div className="flex justify-between text-sm">
              <CategoryBadge category={entry} />
              <span className="text-slate-600">{formatMoney(entry.total)}</span>
            </div>
            <ProgressBar value={entry.total} max={max} color={entry.color} />
          </div>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="bg-white border border-slate-200 rounded-lg p-4">
          <h2 className="font-semibold text-slate-800 mb-2">
            Share of expenses
          </h2>
          {summary.categories.length === 0 ? (
            <p className="text-slate-500 text-sm">No expenses this month.</p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.categories}
                    dataKey="total"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                  >
                    {summary.categories.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatMoney(Number(value))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-4">
          <h2 className="font-semibold text-slate-800 mb-2">Monthly trend</h2>
          {trend.length === 0 ? (
            <p className="text-slate-500 text-sm">No data yet.</p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tickFormatter={shortMonth} />
                  <YAxis
                    tickFormatter={(value) =>
                      Number(value).toLocaleString("en-GB")
                    }
                  />
                  <Tooltip formatter={(value) => formatMoney(Number(value))} />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="expense"
                    name="Expenses"
                    fill="#ef4444"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
