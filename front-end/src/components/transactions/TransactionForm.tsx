import { useState, type FormEvent } from "react";
import type { Category, NewTransaction } from "../../types";
import { todayISO } from "../../lib/format";

interface FormValues {
  amount: string;
  date: string;
  description: string;
  categoryId: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const emptyValues = (): FormValues => ({
  amount: "",
  date: todayISO(),
  description: "",
  categoryId: "",
});

export function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const amount = values.amount.trim().replace(",", ".");

  if (amount === "") errors.amount = "Enter an amount.";
  else if (!/^\d+(\.\d{1,2})?$/.test(amount))
    errors.amount = "Enter a number with at most 2 decimal places.";
  else if (Number(amount) <= 0)
    errors.amount = "The amount must be greater than 0.";

  if (!values.date) errors.date = "Select a date.";
  else if (values.date > todayISO())
    errors.date = "The date cannot be in the future.";

  if (!values.categoryId) errors.categoryId = "Select a category.";
  if (values.description.length > 255)
    errors.description = "The description can have at most 255 characters.";

  return errors;
}

interface TransactionFormProps {
  categories: Category[];
  onSubmit: (data: NewTransaction) => Promise<unknown>;
  isPending: boolean;
}

export default function TransactionForm({
  categories,
  onSubmit,
  isPending,
}: TransactionFormProps) {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FormErrors>({});

  const update = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    try {
      await onSubmit({
        amount: Number(values.amount.replace(",", ".")).toFixed(2),
        date: values.date,
        description: values.description.trim(),
        category_id: Number(values.categoryId),
      });
      setValues(emptyValues());
    } catch {}
  };

  const fieldClass = (field: keyof FormValues) =>
    `mt-1 w-full border rounded px-2 py-1 ${errors[field] ? "border-red-500" : "border-slate-300"}`;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 rounded-lg p-4 grid gap-3 md:grid-cols-5"
    >
      <label className="text-sm text-slate-600">
        Amount (PLN)
        <input
          type="text"
          inputMode="decimal"
          value={values.amount}
          onChange={(event) => update("amount", event.target.value)}
          className={fieldClass("amount")}
        />
        {errors.amount && (
          <span className="block text-xs text-red-600">{errors.amount}</span>
        )}
      </label>

      <label className="text-sm text-slate-600">
        Date
        <input
          type="date"
          max={todayISO()}
          value={values.date}
          onChange={(event) => update("date", event.target.value)}
          className={fieldClass("date")}
        />
        {errors.date && (
          <span className="block text-xs text-red-600">{errors.date}</span>
        )}
      </label>

      <label className="text-sm text-slate-600">
        Category
        <select
          value={values.categoryId}
          onChange={(event) => update("categoryId", event.target.value)}
          className={fieldClass("categoryId")}
        >
          <option value="">— select —</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name} (
              {category.type === "income" ? "income" : "expense"})
            </option>
          ))}
        </select>
        {errors.categoryId && (
          <span className="block text-xs text-red-600">
            {errors.categoryId}
          </span>
        )}
      </label>

      <label className="text-sm text-slate-600">
        Description
        <input
          type="text"
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          className={fieldClass("description")}
        />
        {errors.description && (
          <span className="block text-xs text-red-600">
            {errors.description}
          </span>
        )}
      </label>

      <button
        type="submit"
        disabled={isPending}
        className="self-end bg-slate-900 text-white rounded px-4 py-2 disabled:opacity-50"
      >
        {isPending ? "Saving…" : "Add"}
      </button>
    </form>
  );
}
