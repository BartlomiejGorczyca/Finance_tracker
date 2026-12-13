import {
  CURRENCIES,
  useSettings,
  type CurrencyCode,
} from "../../context/SettingsContext";

export default function Topbar() {
  const { currency, setCurrency } = useSettings();

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <span className="text-slate-500 font-medium">Welcome back!</span>

      <label className="text-sm text-slate-600 flex items-center gap-2">
        Currency
        <select
          value={currency}
          onChange={(event) => setCurrency(event.target.value as CurrencyCode)}
          className="border border-slate-300 rounded px-2 py-1"
        >
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}
