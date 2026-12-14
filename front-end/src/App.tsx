import { Routes, Route } from "react-router";
import AppLayout from "./components/layout/AppLayout.tsx";
import RequireAuth from "./components/RequireAuth";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import TransactionDetails from "./pages/TransactionDetails";
import Budget from "./pages/Budget";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Categories from "./pages/Categories";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/transactions/:id" element={<TransactionDetails />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/budgets" element={<Budget />} />
        <Route path="*" element={<p className="p-6">Page not found.</p>} />
      </Route>
    </Routes>
  );
}
