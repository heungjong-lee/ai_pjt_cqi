// Transaction types and interfaces

export type TransactionType = 'Income' | 'Expense';

export type TransactionCategory =
  | 'Food'
  | 'Transport'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Salary'
  | 'Other';

export interface Transaction {
  id: string;
  amount: number;
  category: TransactionCategory;
  date: string;
  description: string;
  type: TransactionType;
}

export interface TransactionFormData {
  amount: number;
  category: TransactionCategory;
  date: string;
  description: string;
  type: TransactionType;
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export interface CategoryData {
  category: string;
  amount: number;
  color: string;
}

export interface TimelineData {
  date: string;
  income: number;
  expense: number;
}

// AI Insights types
export type AnomalySeverity = 'low' | 'medium' | 'high';

export interface SpendingPattern {
  category: string;
  insight: string;
}

export interface Anomaly {
  description: string;
  severity: AnomalySeverity;
}

export interface Recommendation {
  title: string;
  description: string;
  potentialSavings?: string;
}

export interface BudgetSuggestion {
  category: string;
  suggested: number;
  current: number;
  reasoning: string;
}

export interface AIInsights {
  summary: string;
  spendingPatterns: SpendingPattern[];
  anomalies: Anomaly[];
  recommendations: Recommendation[];
  budgetSuggestions: BudgetSuggestion[];
}

export interface AIInsightsResponse {
  insights: AIInsights;
  generatedAt: string;
}

export interface AIInsightsError {
  error: string;
  details?: string;
}
