import { useNavigate } from "react-router";
import {
  CURRENCIES,
  useSettings,
  type CurrencyCode,
} from "../../context/SettingsContext";
import { useAuth } from "../../context/AuthContext";

export default function Topbar() {
  const { currency, setCurrency } = useSettings();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <span className="text-slate-500 font-medium">
        Signed in as {user?.username ?? "…"}
      </span>

      <div className="flex items-center gap-4">
        <label className="text-sm text-slate-600 flex items-center gap-2">
          Currency
          <select
            value={currency}
            onChange={(event) =>
              setCurrency(event.target.value as CurrencyCode)
            }
            className="border border-slate-300 rounded px-2 py-1"
          >
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>

        <button
          onClick={handleLogout}
          className="text-sm text-slate-500 hover:text-slate-900 underline"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
