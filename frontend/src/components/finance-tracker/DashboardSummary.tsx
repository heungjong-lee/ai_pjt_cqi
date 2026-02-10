'use client';

import { DashboardSummary as SummaryData } from '@/types/finance';
import { formatCurrency } from '@/lib/finance-utils';

interface DashboardSummaryProps {
  summary: SummaryData;
}

export default function DashboardSummary({ summary }: DashboardSummaryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Total Income */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-100 text-sm font-medium mb-1">Total Income</p>
            <p className="text-3xl font-bold">{formatCurrency(summary.totalIncome)}</p>
          </div>
          <div className="bg-green-400 bg-opacity-30 rounded-full p-3">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
        </div>
      </div>

      {/* Total Expenses */}
      <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-red-100 text-sm font-medium mb-1">Total Expenses</p>
            <p className="text-3xl font-bold">{formatCurrency(summary.totalExpense)}</p>
          </div>
          <div className="bg-red-400 bg-opacity-30 rounded-full p-3">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </div>
        </div>
      </div>

      {/* Current Balance */}
      <div className={`bg-gradient-to-br ${
        summary.balance >= 0
          ? 'from-blue-500 to-blue-600'
          : 'from-orange-500 to-orange-600'
      } rounded-lg shadow-lg p-6 text-white`}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`${
              summary.balance >= 0 ? 'text-blue-100' : 'text-orange-100'
            } text-sm font-medium mb-1`}>
              Current Balance
            </p>
            <p className="text-3xl font-bold">{formatCurrency(summary.balance)}</p>
          </div>
          <div className={`${
            summary.balance >= 0 ? 'bg-blue-400' : 'bg-orange-400'
          } bg-opacity-30 rounded-full p-3`}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        {summary.balance < 0 && (
          <div className="mt-3 text-orange-100 text-sm">
            ⚠️ Your expenses exceed your income
          </div>
        )}
      </div>
    </div>
  );
}
