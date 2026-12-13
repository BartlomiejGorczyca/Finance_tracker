import { Routes, Route } from "react-router";
import AppLayout from "./components/layout/AppLayout.tsx";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import TransactionDetails from "./pages/TransactionDetails";
import Budget from "./pages/Budget";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/transactions/:id" element={<TransactionDetails />} />
        <Route path="/budgets" element={<Budget />} />
        <Route
          path="*"
          element={<p className="p-6">Page not found.</p>}
        />
      </Route>
    </Routes>
  );
}
