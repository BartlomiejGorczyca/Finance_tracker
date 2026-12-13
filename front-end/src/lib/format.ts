// Wspólne formatowanie dat — używane na Dashboardzie, w Transakcjach, Szczegółach i Budżetach.
export const formatMonth = (value: string) =>
  new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric" }).format(
    new Date(`${value}-01T00:00:00`),
  );

// Dzisiejsza data w LOKALNEJ strefie, format YYYY-MM-DD.
// Uwaga: new Date().toISOString() daje UTC, więc między północą a 1:00/2:00
// w Polsce podpowiadałby wczorajszy dzień.
export const todayISO = () => new Date().toLocaleDateString("sv-SE");

// "2026-11-09" -> "2026-11"
export const monthOf = (isoDate: string) => isoDate.slice(0, 7);
// Czy string jest poprawnym miesiącem w formacie YYYY-MM (miesiąc 01–12)?
export const isValidMonth = (value: string) =>
  /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
