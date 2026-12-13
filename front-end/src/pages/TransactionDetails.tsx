import { useEffect, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteTransaction, getTransaction, getTransactions } from "../lib/api";
import { useSettings } from "../context/SettingsContext";
import CategoryBadge from "../components/ui/CategoryBadge";
import { formatMonth, monthOf } from "../lib/format";

export default function TransactionDetails() {
  const { id } = useParams();
  const transactionId = Number(id);
  const validId = Number.isInteger(transactionId) && transactionId > 0;

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { formatMoney } = useSettings();

  const {
    data: transaction,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["transactions", transactionId],
    queryFn: () => getTransaction(transactionId),
    enabled: validId,
  });

  const all = useQuery({
    queryKey: ["transactions"],
    queryFn: getTransactions,
  });

  const sameCategoryThisMonth = useMemo(() => {
    if (!transaction) return [];
    return (all.data ?? []).filter(
      (t) =>
        t.id !== transaction.id &&
        t.category.id === transaction.category.id &&
        monthOf(t.date) === monthOf(transaction.date),
    );
  }, [all.data, transaction]);

  useEffect(() => {
    if (transaction)
      document.title = `${transaction.description || "Transaction"} – FinanceTracker`;
    return () => {
      document.title = "FinanceTracker";
    };
  }, [transaction]);

  const remove = useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      navigate("/transactions");
    },
  });

  if (!validId)
    return <p className="p-6 text-red-600">Invalid transaction address.</p>;
  if (isPending) return <p className="p-6 text-slate-500">Loading…</p>;
  if (isError)
    return (
      <p className="p-6 text-red-600">
        Failed to load the transaction: {error.message}
      </p>
    );

  const isIncome = transaction.category.type === "income";

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <Link
        to="/transactions"
        className="text-sm text-slate-500 hover:text-slate-900"
      >
        ← Back to the list
      </Link>

      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        <h1 className="text-2xl font-bold text-slate-900">
          {transaction.description || "No description"}
        </h1>
        <p
          className={`text-3xl font-bold ${isIncome ? "text-emerald-600" : "text-red-600"}`}
        >
          {isIncome ? "+" : "−"}
          {formatMoney(Number(transaction.amount))}
        </p>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <dt className="text-slate-500">Date</dt>
          <dd>{transaction.date}</dd>
          <dt className="text-slate-500">Category</dt>
          <dd>
            <CategoryBadge category={transaction.category} />
          </dd>
          <dt className="text-slate-500">Type</dt>
          <dd>{isIncome ? "Income" : "Expense"}</dd>
        </dl>
        <button
          onClick={() =>
            window.confirm("Delete this transaction?") &&
            remove.mutate(transaction.id)
          }
          disabled={remove.isPending}
          className="text-red-600 hover:underline text-sm disabled:opacity-50"
        >
          Delete transaction
        </button>
      </div>

      <section className="space-y-2">
        <h2 className="font-semibold text-slate-800">
          More in the "{transaction.category.name}" category (
          {formatMonth(monthOf(transaction.date))})
        </h2>
        {sameCategoryThisMonth.length === 0 && (
          <p className="text-sm text-slate-500">None.</p>
        )}
        <ul className="text-sm space-y-1">
          {sameCategoryThisMonth.map((t) => (
            <li key={t.id}>
              <Link to={`/transactions/${t.id}`} className="hover:underline">
                {t.date} · {t.description || "—"} ·{" "}
                {formatMoney(Number(t.amount))}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
