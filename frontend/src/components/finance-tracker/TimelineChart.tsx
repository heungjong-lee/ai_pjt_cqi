'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Transaction } from '@/types/finance';
import { formatCurrency } from '@/lib/finance-utils';

interface TimelineChartProps {
  transactions: Transaction[];
}

export default function TimelineChart({ transactions }: TimelineChartProps) {
  const chartData = useMemo(() => {
    // Group transactions by date
    const dateMap: Record<string, { income: number; expense: number }> = {};

    transactions.forEach((transaction) => {
      const date = transaction.date;

      if (!dateMap[date]) {
        dateMap[date] = { income: 0, expense: 0 };
      }

      if (transaction.type === 'Income') {
        dateMap[date].income += transaction.amount;
      } else {
        dateMap[date].expense += transaction.amount;
      }
    });

    // Convert to array and sort by date
    return Object.entries(dateMap)
      .map(([date, values]) => ({
        date: new Date(date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        fullDate: date,
        Income: values.income,
        Expense: values.expense,
      }))
      .sort((a, b) => new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime())
      .slice(-14); // Show last 14 days
  }, [transactions]);

  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Income vs Expenses Over Time</h2>
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <p className="text-lg">No transaction data available</p>
            <p className="text-sm mt-2">Add some transactions to see the timeline</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Income vs Expenses Over Time</h2>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            stroke="#6b7280"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            stroke="#6b7280"
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip
            formatter={(value) => formatCurrency(Number(value))}
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              padding: '0.5rem',
            }}
          />
          <Legend />
          <Bar dataKey="Income" fill="#10b981" radius={[8, 8, 0, 0]} />
          <Bar dataKey="Expense" fill="#ef4444" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      {/* Summary stats */}
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-green-700 font-medium mb-1">Total Income (shown)</p>
          <p className="text-2xl font-bold text-green-900">
            {formatCurrency(chartData.reduce((sum, item) => sum + item.Income, 0))}
          </p>
        </div>
        <div className="bg-red-50 rounded-lg p-4">
          <p className="text-sm text-red-700 font-medium mb-1">Total Expenses (shown)</p>
          <p className="text-2xl font-bold text-red-900">
            {formatCurrency(chartData.reduce((sum, item) => sum + item.Expense, 0))}
          </p>
        </div>
      </div>
    </div>
  );
}
