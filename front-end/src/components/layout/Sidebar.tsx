import { NavLink } from "react-router";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md transition ${isActive ? "bg-slate-800 text-white" : "hover:bg-slate-800 hover:text-white"}`;

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-slate-300 h-screen p-4 flex flex-col gap-2">
      <h2 className="text-white text-xl font-bold mb-6 px-2">FinanceTracker</h2>

      <NavLink to="/" end className={linkClass}>
        Dashboard
      </NavLink>
      <NavLink to="/transactions" className={linkClass}>
        Transactions
      </NavLink>
      <NavLink to="/categories" className={linkClass}>
        Categories
      </NavLink>
      <NavLink to="/budgets" className={linkClass}>
        Budgets
      </NavLink>
    </aside>
  );
}
