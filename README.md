# Finance_tracker

## About

A web app to manage monthly personal finances: Track your incomes and expanses, manage your budget, create custom categories, visualize financial data through interactive graphs and statistics.

This project is being developed as part of the "Front-end Programing" course.

## Team

Bartek Gorczyca 56002

## Features

Below is a list of the planned application features.

| Feature Name                      | What the user does                                                      | View                     | Data      | Most challenging                                                           | Done when                                                                                         |
| :-------------------------------- | :---------------------------------------------------------------------- | :----------------------- | :-------- | :------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------ |
| **Registration & Login**          | Creates an account, logs in, logs out.                                  | Login/Register screen    | API (JWT) | Correct handling of tokens in the API client.                              | User sees their Dashboard only after logging in.                                                  |
| **Custom Categories**             | Adds, edits, and deletes categories (name, type, color, icon).          | `/categories`            | API       | Selecting color and icon from ready-made libraries                         | A new category appears in the list and can be used in a transaction.                              |
| **Add/Edit Transaction**          | Fills out a form (amount, date, category, description) with validation. | Modal on `/transactions` | API       | Form validation before submitting.                                         | The form blocks invalid data (e.g., negative amount), and a valid transaction is saved to the DB. |
| **Transaction List with Filters** | Browses history, filters by month, category, and type.                  | `/transactions`          | API       | Synchronizing UI filters with backend queries.                             | Changing the filter immediately updates the list visible on the screen.                           |
| **Monthly Budget**                | Sets a spending limit for a category. Sees a progress bar.              | `/budgets`               | API       | Visual alert (red bar) when the limit is exceeded.                         | User sees on the Dashboard that they spent e.g., 80% of their food budget.                        |
| **Monthly Dashboard**             | Views total income, expenses, and current balance.                      | `/` (main)               | API       | Fetching and summing data in a single request (aggregation).               | Cards on the main page show current data for the current month.                                   |
| **Charts**                        | Analyzes expenses by category and monthly trend.                        | `/` (main)               | API       | Correctly mapping data from the API to the structure required by Recharts. | Charts render correctly and react to data changes.                                                |

## Stack

**Frontend**

- React 19.3.1 + TypeScript 7.0.2 + Vite 8.3.6
- React Router 8.5.1
- TanStack Query 5.108.4
- Tailwind CSS 4.3.5
- oxlint 1.90

**Backend**

- Python 3.14 + Django 6.1.2 + Django REST Framework 3.18.3
- PostgreSQL 18.6
- Django ORM, migracje, Django Admin

**Planned**

- SimpleJWT (logowanie)
- Recharts (wykresy)
- React Hook Form + zod (formularze złożone)
- Zustand (jeśli kontekst przestanie wystarczać)
- Docker, GitHub Actions, Railway/Vercel
- Sentry, Prometheus, Grafana (monitoring)

## How to initialize

Requirements: Python 3.14, Node.js 20+, PostgreSQL 18 with 'finance_db' db.

**Backend**

```bash
cd back-end
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

**Frontend**(second terminal)

```bash
cd front-end
npm install
npm run dev
```

**Links**

- App: http://localhost:5173
- API + Browsable API: http://127.0.0.1:8000/api/
- Django Admin panel: http://127.0.0.1:8000/admin/

## Running with Docker

The whole stack (PostgreSQL + Django + React/nginx) runs with one command:

```bash
docker compose up --build
```

- Front-end(nginx) - http://localhost:8080
- API + Browsable API - http://localhost:8080/api/
- Django admin - http://localhost:8080/admin/

The data base live in the postgre_data volume, so it survives docker compose down. Create an admin account inside the container:

```bash
docker compose exec backend python manage.py createsuperuser
```
