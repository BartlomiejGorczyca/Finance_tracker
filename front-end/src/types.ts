export type CategoryType = "income" | "expense";

export interface Category {
  id: number;
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
}

export interface Transaction {
  id: number;
  amount: string;
  date: string;
  description: string;
  category: Category;
}

export interface NewTransaction {
  amount: string;
  date: string;
  description: string;
  category_id: number;
}

export interface MonthlyBudget {
  id: number;
  categoryId: number;
  year: number;
  month: number;
  limit: number;
}

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface NewCategory {
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
}
