import type { Category, NewTransaction, Transaction } from "../types";

const API_URL = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`API ${response.status}: ${body}`);
  }

  if (response.status === 204) return undefined as T;

  return response.json() as Promise<T>;
}

export const getTransactions = () => request<Transaction[]>("/transactions/");
export const getTransaction = (id: number) =>
  request<Transaction>(`/transactions/${id}/`);
export const getCategories = () => request<Category[]>("/categories/");

export const createTransaction = (data: NewTransaction) =>
  request<Transaction>("/transactions/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const deleteTransaction = (id: number) =>
  request<void>(`/transactions/${id}/`, { method: "DELETE" });
