import type {
  Category,
  NewCategory,
  NewTransaction,
  Transaction,
  User,
} from "../types";

const API_URL = "/api";
const ACCESS_KEY = "ft-access";
const REFRESH_KEY = "ft-refresh";

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY);

export function setTokens(access: string, refresh: string) {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (!refresh) return null;

  const response = await fetch(`${API_URL}/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    clearTokens();
    window.location.assign("/login");
    return null;
  }

  const data = (await response.json()) as { access: string };
  localStorage.setItem(ACCESS_KEY, data.access);
  return data.access;
}

async function request<T>(
  path: string,
  options?: RequestInit,
  retry = true,
): Promise<T> {
  const token = getAccessToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });

  if (response.status === 401 && retry) {
    const fresh = await refreshAccessToken();
    if (fresh) return request<T>(path, options, false);
  }

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`API ${response.status}: ${body}`);
  }

  if (response.status === 204) return undefined as T;

  return response.json() as Promise<T>;
}

export const login = (username: string, password: string) =>
  request<{ access: string; refresh: string }>(
    "/token/",
    { method: "POST", body: JSON.stringify({ username, password }) },
    false,
  );

export const register = (data: {
  username: string;
  email?: string;
  password: string;
}) =>
  request<{ access: string; refresh: string; user: User }>(
    "/register/",
    { method: "POST", body: JSON.stringify(data) },
    false,
  );

export const getMe = () => request<User>("/me/");

export const getTransactions = () => request<Transaction[]>("/transactions/");
export const getTransaction = (id: number) =>
  request<Transaction>(`/transactions/${id}/`);
export const updateTransaction = (id: number, data: Partial<NewTransaction>) =>
  request<Transaction>(`/transactions/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
export const getCategories = () => request<Category[]>("/categories/");

export const createTransaction = (data: NewTransaction) =>
  request<Transaction>("/transactions/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const deleteTransaction = (id: number) =>
  request<void>(`/transactions/${id}/`, { method: "DELETE" });

export const createCategory = (data: NewCategory) =>
  request<Category>("/categories/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateCategory = (id: number, data: NewCategory) =>
  request<Category>(`/categories/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteCategory = (id: number) =>
  request<void>(`/categories/${id}/`, { method: "DELETE" });
