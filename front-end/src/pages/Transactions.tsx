import { useCallback, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTransaction,
  deleteTransaction,
  getCategories,
  getTransactions,
} from "../lib/api";
import type { CategoryType } from "../types";
import { useSettings } from "../context/SettingsContext";
import { formatMonth, monthOf } from "../lib/format";
import TransactionForm from "../components/transactions/TransactionForm";
import TransactionRow from "../components/transactions/TransactionRow";

export default function Transactions() {
  const queryClient = useQueryClient();
  const { formatMoney } = useSettings();

  const [month, setMonth] = useState("");
  const [type, setType] = useState<"" | CategoryType>("");
  const [categoryId, setCategoryId] = useState("");

  const transactions = useQuery({
    queryKey: ["transactions"],
    queryFn: getTransactions,
  });
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60_000,
  });

  const create = useMutation({
    mutationFn: createTransaction,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["transactions"] }),
  });

  const remove = useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["transactions"] }),
  });
  const { mutate: removeTransaction } = remove; // stała referencja → useCallback ma sens

  const handleDelete = useCallback(
    (id: number) => {
      if (window.confirm("Delete this transaction?")) removeTransaction(id);
    },
    [removeTransaction],
  );

  // Liczone tylko przy zmianie danych — nie przy każdym znaku w formularzu.
  const months = useMemo(
    () =>
      Array.from(new Set((transactions.data ?? []).map((t) => monthOf(t.date))))
        .sort()
        .reverse(),
    [transactions.data],
  );

  const visible = useMemo(
    () =>
      (transactions.data ?? []).filter(
        (t) =>
          (month === "" || monthOf(t.date) === month) &&
          (type === "" || t.category.type === type) &&
          (categoryId === "" || t.category.id === Number(categoryId)),
      ),
    [transactions.data, month, type, categoryId],
  );

  const hasFilters = month !== "" || type !== "" || categoryId !== "";
  const selectClass = "mt-1 block border border-slate-300 rounded px-2 py-1";

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">
        Transactions{" "}
        <span className="text-slate-400 font-normal">
          — {month === "" ? "all months" : formatMonth(month)}
        </span>
      </h1>

      <TransactionForm
        categories={categories.data ?? []}
        onSubmit={create.mutateAsync}
        isPending={create.isPending}
      />
      {create.isError && (
        <p className="text-red-600 text-sm">
          Could not add the transaction: {create.error.message}
        </p>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm text-slate-600">
          Month
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className={selectClass}
          >
            <option value="">All</option>
            {months.map((value) => (
              <option key={value} value={value}>
                {formatMonth(value)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-600">
          Type
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "" | CategoryType)}
            className={selectClass}
          >
            <option value="">All</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
        </label>
        <label className="text-sm text-slate-600">
          Category
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={selectClass}
          >
            <option value="">All</option>
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button
            onClick={() => {
              setMonth("");
              setType("");
              setCategoryId("");
            }}
            className="text-sm text-slate-500 hover:text-slate-900 underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {transactions.isPending && <p className="text-slate-500">Loading…</p>}
      {transactions.isError && (
        <p className="text-red-600">
          Failed to load data: {transactions.error.message}
        </p>
      )}

      {transactions.data && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="text-left px-4 py-2">Date</th>
                <th className="text-left px-4 py-2">Description</th>
                <th className="text-left px-4 py-2">Category</th>
                <th className="text-right px-4 py-2">Amount</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((t) => (
                <TransactionRow
                  key={t.id}
                  transaction={t}
                  formatMoney={formatMoney}
                  onDelete={handleDelete}
                  isDeleting={remove.isPending && remove.variables === t.id}
                />
              ))}
            </tbody>
          </table>
          {visible.length === 0 && (
            <p className="p-4 text-slate-500">
              {hasFilters
                ? "No transactions match the selected filters."
                : "No transactions yet — add the first one above."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
