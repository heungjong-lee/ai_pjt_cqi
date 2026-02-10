'use client';

import { Transaction } from '@/types/finance';
import { formatCurrency, formatDate, categoryIcons } from '@/lib/finance-utils';

interface TransactionItemProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
}

export default function TransactionItem({ transaction, onDelete }: TransactionItemProps) {
  const isIncome = transaction.type === 'Income';

  return (
    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4 flex-1">
        {/* Category Icon */}
        <div className="text-3xl">
          {categoryIcons[transaction.category]}
        </div>

        {/* Transaction Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900 truncate">
              {transaction.description}
            </h3>
            <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
              {transaction.category}
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {formatDate(transaction.date)}
          </p>
        </div>

        {/* Amount */}
        <div className="text-right">
          <p className={`text-lg font-bold ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
            {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {transaction.type}
          </p>
        </div>

        {/* Delete Button */}
        <button
          onClick={() => onDelete(transaction.id)}
          className="ml-4 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          aria-label="Delete transaction"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
