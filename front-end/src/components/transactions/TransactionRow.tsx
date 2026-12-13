import { memo } from "react";
import { Link } from "react-router";
import type { Transaction } from "../../types";
import CategoryBadge from "../ui/CategoryBadge";

interface TransactionRowProps {
  transaction: Transaction;
  formatMoney: (amountPln: number) => string;
  onDelete: (id: number) => void;
  isDeleting: boolean;
}

function TransactionRow({
  transaction,
  formatMoney,
  onDelete,
  isDeleting,
}: TransactionRowProps) {
  const isIncome = transaction.category.type === "income";

  return (
    <tr className="border-t border-slate-100 hover:bg-slate-50">
      <td className="px-4 py-2 text-slate-600">{transaction.date}</td>
      <td className="px-4 py-2">
        <Link
          to={`/transactions/${transaction.id}`}
          className="hover:underline"
        >
          {transaction.description || "—"}
        </Link>
      </td>
      <td className="px-4 py-2">
        <CategoryBadge category={transaction.category} />
      </td>
      <td
        className={`px-4 py-2 text-right font-medium ${isIncome ? "text-emerald-600" : "text-red-600"}`}
      >
        {isIncome ? "+" : "−"}
        {formatMoney(Number(transaction.amount))}
      </td>
      <td className="px-4 py-2 text-right">
        <button
          onClick={() => onDelete(transaction.id)}
          disabled={isDeleting}
          className="text-slate-400 hover:text-red-600 disabled:opacity-50"
        >
          {isDeleting ? "Deleting…" : "Delete"}
        </button>
      </td>
    </tr>
  );
}

export default memo(TransactionRow);
