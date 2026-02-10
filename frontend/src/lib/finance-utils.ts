import { TransactionCategory } from '@/types/finance';

// Category colors for charts and UI
export const categoryColors: Record<TransactionCategory, string> = {
  Food: '#ef4444',
  Transport: '#3b82f6',
  Entertainment: '#8b5cf6',
  Shopping: '#ec4899',
  Bills: '#f59e0b',
  Salary: '#10b981',
  Other: '#6b7280',
};

// Category icons (using emoji)
export const categoryIcons: Record<TransactionCategory, string> = {
  Food: '🍔',
  Transport: '🚗',
  Entertainment: '🎮',
  Shopping: '🛍️',
  Bills: '📄',
  Salary: '💰',
  Other: '📌',
};

// Format currency
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

// Format date
export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// Get date for input (YYYY-MM-DD format)
export const getInputDate = (date: Date = new Date()): string => {
  return date.toISOString().split('T')[0];
};
