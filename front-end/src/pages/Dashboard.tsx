import { useQuery } from '@tanstack/react-query'
import { getTransactions } from '../lib/api'

const currency = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })

export default function Dashboard() {
  const { data = [], isPending, isError } = useQuery({
    queryKey: ['transactions'],
    queryFn: getTransactions,
  })

  if (isPending) return <p className="p-6 text-slate-500">Ładowanie…</p>
  if (isError) {
    return <p className="p-6 text-red-600">Nie udało się pobrać danych. Czy backend działa?</p>
  }

  // Sumowanie po stronie klienta — dla MVP wystarczy
  const income = data
    .filter((transaction) => transaction.category.type === 'income')
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0)

  const expense = data
    .filter((transaction) => transaction.category.type === 'expense')
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0)

  const balance = income - expense

  const byCategory = Object.values(
    data
      .filter((transaction) => transaction.category.type === 'expense')
      .reduce<Record<string, { name: string; color: string; total: number }>>(
        (acc, transaction) => {
          const key = String(transaction.category.id)
          acc[key] ??= {
            name: transaction.category.name,
            color: transaction.category.color,
            total: 0,
          }
          acc[key].total += Number(transaction.amount)
          return acc
        },
        {},
      ),
  ).sort((a, b) => b.total - a.total)

  const max = Math.max(...byCategory.map((entry) => entry.total), 1)

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-500">Przychody</p>
          <p className="text-2xl font-bold text-emerald-600">{currency.format(income)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-500">Wydatki</p>
          <p className="text-2xl font-bold text-red-600">{currency.format(expense)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-500">Bilans</p>
          <p className={`text-2xl font-bold ${balance >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
            {currency.format(balance)}
          </p>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <h2 className="font-semibold text-slate-800">Wydatki według kategorii</h2>
        {byCategory.length === 0 && <p className="text-slate-500 text-sm">Brak wydatków.</p>}
        {byCategory.map((entry) => (
          <div key={entry.name} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}
              </span>
              <span className="text-slate-600">{currency.format(entry.total)}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded">
              <div
                className="h-2 rounded"
                style={{
                  width: `${(entry.total / max) * 100}%`,
                  backgroundColor: entry.color,
                }}
              />
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
