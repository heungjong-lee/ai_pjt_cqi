import { Transaction, AIInsights, AIInsightsResponse } from '@/types/finance';

/**
 * Calls the Next.js API route to generate AI insights
 *
 * This function calls /api/ai-insights instead of calling Anthropic directly
 * to avoid CORS issues. The API route provides intelligent fallback to mock
 * insights when no API key is configured.
 *
 * Why use API route instead of direct calls?
 * - Direct browser calls to api.anthropic.com are blocked by CORS policy
 * - API routes run on server (same origin) so no CORS issues
 * - Provides smart mock insights for demo/testing without configuration
 *
 * To upgrade to real Anthropic API:
 * 1. Get API key from console.anthropic.com
 * 2. Add to .env.local: ANTHROPIC_API_KEY=your-key-here
 * 3. Restart dev server
 */
export async function callAnthropicDirectly(transactions: Transaction[]): Promise<AIInsightsResponse> {
  try {
    // Call Next.js API route (no CORS issues)
    const response = await fetch('/api/ai-insights', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        transactions
      })
    });

    if (!response.ok) {
      // Try to extract error details
      const errorData = await response.json().catch(() => ({}));

      // Handle specific error cases
      if (response.status === 429) {
        throw new Error('Too many requests. Please wait a moment and try again.');
      } else if (response.status === 400) {
        throw new Error(errorData.details || 'Invalid request');
      } else if (response.status >= 500) {
        throw new Error(errorData.details || 'Service temporarily unavailable');
      } else {
        throw new Error(errorData.details || 'Unable to generate insights');
      }
    }

    const data = await response.json();

    // Validate response structure
    if (!data.insights || !validateAIInsights(data.insights)) {
      throw new Error('Invalid response format');
    }

    return {
      insights: data.insights,
      generatedAt: data.generatedAt || new Date().toISOString(),
    };

  } catch (error) {
    // Re-throw with user-friendly message
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Unable to generate insights. Please check your connection and try again.');
  }
}

/**
 * Formats transactions for AI analysis
 * Groups by category and provides summary statistics
 */
export function formatTransactionsForAI(transactions: Transaction[]): string {
  if (transactions.length === 0) {
    return 'No transactions available.';
  }

  // Calculate summary stats
  const totalIncome = transactions
    .filter((t) => t.type === 'Income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Group by category
  const categoryTotals: Record<string, number> = {};
  const categoryTransactions: Record<string, Transaction[]> = {};

  transactions.forEach((t) => {
    if (!categoryTotals[t.category]) {
      categoryTotals[t.category] = 0;
      categoryTransactions[t.category] = [];
    }
    categoryTotals[t.category] += t.amount;
    categoryTransactions[t.category].push(t);
  });

  // Build formatted string
  let output = `Financial Overview:\n`;
  output += `Total Transactions: ${transactions.length}\n`;
  output += `Total Income: $${totalIncome.toFixed(2)}\n`;
  output += `Total Expenses: $${totalExpense.toFixed(2)}\n`;
  output += `Net Balance: $${(totalIncome - totalExpense).toFixed(2)}\n\n`;

  output += `Transactions by Category:\n`;
  Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a)
    .forEach(([category, total]) => {
      const count = categoryTransactions[category].length;
      const avgAmount = total / count;
      output += `- ${category}: $${total.toFixed(2)} (${count} transactions, avg $${avgAmount.toFixed(2)})\n`;
    });

  output += `\nRecent Transactions (last 10):\n`;
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  recentTransactions.forEach((t) => {
    output += `- ${t.date}: ${t.type === 'Income' ? '+' : '-'}$${t.amount.toFixed(2)} - ${t.category} (${t.description})\n`;
  });

  return output;
}

/**
 * Validates AI response structure
 */
export function validateAIInsights(data: any): boolean {
  if (!data || typeof data !== 'object') {
    return false;
  }

  // Check required fields
  const requiredFields = ['summary', 'spendingPatterns', 'anomalies', 'recommendations', 'budgetSuggestions'];
  for (const field of requiredFields) {
    if (!(field in data)) {
      console.error(`Missing required field: ${field}`);
      return false;
    }
  }

  // Check array fields
  if (!Array.isArray(data.spendingPatterns) ||
      !Array.isArray(data.anomalies) ||
      !Array.isArray(data.recommendations) ||
      !Array.isArray(data.budgetSuggestions)) {
    console.error('Invalid array fields in AI response');
    return false;
  }

  return true;
}

/**
 * Cache key for insights
 */
export function getInsightsCacheKey(transactions: Transaction[]): string {
  // Create a simple hash based on transaction count and total amounts
  const hash = transactions.reduce((acc, t) => acc + t.amount, 0);
  return `insights_${transactions.length}_${hash.toFixed(2)}`;
}

/**
 * Cache management
 */
interface CachedInsight {
  data: any;
  timestamp: number;
}

const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export class InsightsCache {
  private static storage: Record<string, CachedInsight> = {};

  static get(key: string): any | null {
    const cached = this.storage[key];
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > CACHE_DURATION) {
      delete this.storage[key];
      return null;
    }

    return cached.data;
  }

  static set(key: string, data: any): void {
    this.storage[key] = {
      data,
      timestamp: Date.now(),
    };
  }

  static clear(): void {
    this.storage = {};
  }
}
