import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteTransaction,
  getCategories,
  getTransaction,
  getTransactions,
  updateTransaction,
} from "../lib/api";
import { useSettings } from "../context/SettingsContext";
import CategoryBadge from "../components/ui/CategoryBadge";
import { validate } from "../components/transactions/TransactionForm";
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
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({});
  const [formError, setFormError] = useState<string | null>(null);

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

  const update = useMutation({
    mutationFn: (data: {
      amount: string;
      date: string;
      description: string;
      category_id: number;
    }) => updateTransaction(transactionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setIsEditing(false);
      setFormError(null);
    },
    onError: (err) =>
      setFormError(
        err instanceof Error ? err.message : "Could not save the transaction.",
      ),
  });

  const startEdit = () => {
    if (!transaction) return;
    setAmount(transaction.amount);
    setDate(transaction.date);
    setDescription(transaction.description);
    setCategoryId(String(transaction.category.id));
    setErrors({});
    setFormError(null);
    setIsEditing(true);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate({ amount, date, description, categoryId });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    update.mutate({
      amount: Number(amount.replace(",", ".")).toFixed(2),
      date,
      description: description.trim(),
      category_id: Number(categoryId),
    });
  };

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
  const fieldClass = (field: keyof typeof errors) =>
    `mt-1 h-9 w-full border rounded px-2 py-1 ${errors[field] ? "border-red-500" : "border-slate-300"}`;

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <Link
        to="/transactions"
        className="text-sm text-slate-500 hover:text-slate-900"
      >
        ← Back to the list
      </Link>

      {isEditing ? (
        <form
          onSubmit={handleSave}
          noValidate
          className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            Edit transaction
          </h2>
          {formError && <p className="text-sm text-red-600">{formError}</p>}

          <label className="block text-sm text-slate-600">
            Amount (PLN)
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={fieldClass("amount")}
            />
            {errors.amount && (
              <span className="block text-xs text-red-600">
                {errors.amount}
              </span>
            )}
          </label>

          <label className="block text-sm text-slate-600">
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={fieldClass("date")}
            />
            {errors.date && (
              <span className="block text-xs text-red-600">{errors.date}</span>
            )}
          </label>

          <label className="block text-sm text-slate-600">
            Category
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={fieldClass("categoryId")}
            >
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type})
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <span className="block text-xs text-red-600">
                {errors.categoryId}
              </span>
            )}
          </label>

          <label className="block text-sm text-slate-600">
            Description
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={fieldClass("description")}
            />
            {errors.description && (
              <span className="block text-xs text-red-600">
                {errors.description}
              </span>
            )}
          </label>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={update.isPending}
              className="h-9 bg-slate-900 text-white rounded px-4 disabled:opacity-50"
            >
              {update.isPending ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-sm text-slate-500 underline"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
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
          <div className="flex gap-4 text-sm">
            <button
              onClick={startEdit}
              className="text-slate-600 hover:underline"
            >
              Edit
            </button>
            <button
              onClick={() =>
                window.confirm("Delete this transaction?") &&
                remove.mutate(transaction.id)
              }
              disabled={remove.isPending}
              className="text-red-600 hover:underline disabled:opacity-50"
            >
              Delete transaction
            </button>
          </div>
        </div>
      )}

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
