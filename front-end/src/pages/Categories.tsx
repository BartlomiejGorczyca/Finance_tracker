import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../lib/api";
import type { Category, CategoryType, NewCategory } from "../types";
import CategoryBadge from "../components/ui/CategoryBadge";

const emptyForm: NewCategory = {
  name: "",
  type: "expense",
  color: "#64748b",
  icon: "tag",
};

export default function Categories() {
  const queryClient = useQueryClient();
  const {
    data: categories = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const [form, setForm] = useState<NewCategory>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    // transakcje mają zagnieżdżoną kategorię — po zmianie trzeba je odświeżyć
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
  };

  const save = useMutation({
    mutationFn: () =>
      editingId === null
        ? createCategory(form)
        : updateCategory(editingId, form),
    onSuccess: () => {
      refresh();
      setForm(emptyForm);
      setEditingId(null);
      setError(null);
    },
    onError: (err) =>
      setError(
        err instanceof Error ? err.message : "Could not save the category.",
      ),
  });

  const remove = useMutation({
    mutationFn: deleteCategory,
    onSuccess: refresh,
    onError: (err) =>
      setError(
        err instanceof Error ? err.message : "Could not delete the category.",
      ),
  });

  const update = (field: keyof NewCategory, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.name.trim() === "") {
      setError("Enter a category name.");
      return;
    }
    save.mutate();
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      type: category.type,
      color: category.color,
      icon: category.icon,
    });
    setError(null);
  };

  if (isPending) return <p className="p-6 text-slate-500">Loading…</p>;
  if (isError)
    return <p className="p-6 text-red-600">Failed to load categories.</p>;

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-slate-900">Categories</h1>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-lg p-4 grid gap-3 md:grid-cols-5"
      >
        <label className="text-sm text-slate-600">
          Name
          <input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className="mt-1 h-9 w-full border border-slate-300 rounded px-2 py-1"
          />
        </label>

        <label className="text-sm text-slate-600">
          Type
          <select
            value={form.type}
            onChange={(e) => update("type", e.target.value as CategoryType)}
            className="mt-1 h-9 w-full border border-slate-300 rounded px-2 py-1"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>

        <label className="text-sm text-slate-600">
          Color
          <input
            type="color"
            value={form.color}
            onChange={(e) => update("color", e.target.value)}
            className="mt-1 h-9 w-full cursor-pointer rounded border border-slate-300 bg-white p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded [&::-webkit-color-swatch]:border-0 [&::-moz-color-swatch]:border-0"
          />
        </label>

        <label className="text-sm text-slate-600">
          Icon
          <input
            value={form.icon}
            onChange={(e) => update("icon", e.target.value)}
            className="mt-1 h-9 w-full border border-slate-300 rounded px-2 py-1"
          />
        </label>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            disabled={save.isPending}
            className="h-9 bg-slate-900 text-white rounded px-4 disabled:opacity-50"
          >
            {editingId === null ? "Add" : "Save"}
          </button>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
                setError(null);
              }}
              className="text-sm text-slate-500 underline"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <ul className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
        {categories.length === 0 && (
          <li className="p-4 text-slate-500">
            No categories yet — add the first one above.
          </li>
        )}
        {categories.map((category) => (
          <li
            key={category.id}
            className="flex items-center justify-between px-4 py-3"
          >
            <span className="flex items-center gap-3">
              <CategoryBadge category={category} />
              <span className="text-xs text-slate-400">{category.type}</span>
            </span>
            <span className="flex items-center gap-3 text-sm">
              <button
                onClick={() => startEdit(category)}
                className="text-slate-500 hover:text-slate-900"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`Delete category "${category.name}"?`))
                    remove.mutate(category.id);
                }}
                disabled={remove.isPending}
                className="text-red-600 hover:underline disabled:opacity-50"
              >
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
