import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
export type CurrencyCode = "PLN" | "EUR" | "USD";
export const CURRENCIES: CurrencyCode[] = ["PLN", "EUR", "USD"];

const RATES: Record<CurrencyCode, number> = { PLN: 1, EUR: 0.235, USD: 0.27 };
const KEY = "ft-currency";

interface SettingsValue {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  formatMoney: (amountPln: number) => string;
}

const SettingsContext = createContext<SettingsValue | null>(null);

function readCurrency(): CurrencyCode {
  const saved = localStorage.getItem(KEY);
  return saved === "EUR" || saved === "USD" ? saved : "PLN";
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>(readCurrency);

  useEffect(() => {
    localStorage.setItem(KEY, currency);
  }, [currency]);

  const formatter = useMemo(
    () => new Intl.NumberFormat("pl-PL", { style: "currency", currency }),
    [currency],
  );

  const formatMoney = useCallback(
    (amountPln: number) => formatter.format(amountPln * RATES[currency]),
    [formatter, currency],
  );

  const value = useMemo(
    () => ({ currency, setCurrency, formatMoney }),
    [currency, formatMoney],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx)
    throw new Error("useSettings must be used within <SettingsProvider>");
  return ctx;
}
