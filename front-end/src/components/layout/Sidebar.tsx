import { Link } from 'react-router';

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-slate-300 h-screen p-4 flex flex-col gap-2">
      <h2 className="text-white text-xl font-bold mb-6 px-2">FinanceTracker</h2>

      <Link to="/" className="px-3 py-2 rounded-md hover:bg-slate-800 hover:text-white transition">
        Dashboard
      </Link>
      <Link to="/transactions" className="px-3 py-2 rounded-md hover:bg-slate-800 hover:text-white transition">
        Transactions
      </Link>
      <Link to="/budgets" className="px-3 py-2 rounded-md hover:bg-slate-800 hover:text-white transition">
        Budgets
      </Link>
    </aside>
  );
}
