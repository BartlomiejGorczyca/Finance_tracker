import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createTransaction,
  deleteTransaction,
  getCategories,
  getTransactions,
} from '../lib/api'

const currency = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })

export default function Transactions() {
  const queryClient = useQueryClient()

  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [month, setMonth] = useState('')
  const transactions = useQuery({ queryKey: ['transactions'], queryFn: getTransactions })
  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: 5 * 60_000,
  })

  const create = useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      setAmount('')
      setDescription('')
    },
  })
  const months = Array.from(
    new Set((transactions.data ?? []).map((transaction) => transaction.date.slice(0, 7))),
  ).sort().reverse()

  const formatMonth = (value: string) =>
    new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric' }).format(
      new Date(`${value}-01T00:00:00`),
    )
  const remove = useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['transactions'] }),
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    create.mutate({ amount, date, description, category_id: Number(categoryId) })
  }

  const visible = (transactions.data ?? []).filter((transaction) =>
    month === '' ? true : transaction.date.startsWith(month),
  )
  const monthLabel = month === '' ? 'wszystkie miesiące' : formatMonth(month)
  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">
          Transakcje <span className="text-slate-400 font-normal">— {monthLabel}</span>
        </h1>

        <div className="flex items-end gap-2">
          <label className="text-sm text-slate-600">
            Miesiąc
            <select
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="mt-1 border border-slate-300 rounded px-2 py-1"
            >
              <option value="">Wszystkie miesiące</option>
              {months.map((value) => (
                <option key={value} value={value}>
                  {formatMonth(value)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-lg p-4 grid gap-3 md:grid-cols-5"
      >
        <label className="text-sm text-slate-600">
          Kwota
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="mt-1 w-full border border-slate-300 rounded px-2 py-1"
          />
        </label>

        <label className="text-sm text-slate-600">
          Data
          <input
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-1 w-full border border-slate-300 rounded px-2 py-1"
          />
        </label>
        <label className="text-sm text-slate-600">
          Kategoria
          <select
            required
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="mt-1 w-full border border-slate-300 rounded px-2 py-1"
          >
            <option value="">— wybierz —</option>
            {categories.data?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name} ({category.type})
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-600">
          Opis
          <input
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-1 w-full border border-slate-300 rounded px-2 py-1"
          />
        </label>

        <button
          type="submit"
          disabled={create.isPending}
          className="self-end bg-slate-900 text-white rounded px-4 py-2 disabled:opacity-50"
        >
          {create.isPending ? 'Zapisywanie…' : 'Dodaj'}
        </button>
      </form>

      {create.isError && (
        <p className="text-red-600 text-sm">Nie udało się dodać: {create.error.message}</p>
      )}

      {transactions.isPending && <p className="text-slate-500">Ładowanie…</p>}
      {transactions.isError && (
        <p className="text-red-600">Błąd pobierania danych. Czy backend działa?</p>
      )}

      {transactions.data && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="text-left px-4 py-2">Data</th>
                <th className="text-left px-4 py-2">Opis</th>
                <th className="text-left px-4 py-2">Kategoria</th>
                <th className="text-right px-4 py-2">Kwota</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((transaction) => (
                <tr key={transaction.id} className="border-t border-slate-100">
                  <td className="px-4 py-2 text-slate-600">{transaction.date}</td>
                  <td className="px-4 py-2">{transaction.description || '—'}</td>
                  <td className="px-4 py-2">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: transaction.category.color }}
                      />
                      {transaction.category.name}
                    </span>
                  </td>
                  <td
                    className={`px-4 py-2 text-right font-medium ${
                      transaction.category.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {transaction.category.type === 'income' ? '+' : '−'}
                    {currency.format(Number(transaction.amount))}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <button
                      onClick={() => remove.mutate(transaction.id)}
                      disabled={remove.isPending}
                      className="text-slate-400 hover:text-red-600"
                    >
                      Usuń
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && (
            <p className="p-4 text-slate-500">
              {month === ''
                ? 'Brak transakcji — dodaj pierwszą powyżej.'
                : 'Brak transakcji w wybranym miesiącu.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
