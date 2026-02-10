/**
 * AI Insights API Route
 *
 * This route acts as a proxy to prevent CORS issues when calling the Anthropic API.
 * It provides smart fallback to mock insights when API key is not configured.
 *
 * Why use this route instead of direct browser calls?
 * - Browsers block direct calls to external APIs due to CORS policy
 * - This route runs on the server (same origin) so no CORS issues
 * - Provides fallback to mock insights for demo/testing without API key
 *
 * To use real Anthropic API:
 * 1. Get API key from console.anthropic.com
 * 2. Add to .env.local: ANTHROPIC_API_KEY=your-key-here
 * 3. Restart dev server
 */

import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { Transaction, AIInsights } from '@/types/finance';
import { formatTransactionsForAI, validateAIInsights } from '@/lib/ai-utils';

// Rate limiting (simple in-memory implementation)
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const requests = rateLimitMap.get(identifier) || [];

  // Remove old requests outside the window
  const recentRequests = requests.filter(time => now - time < RATE_LIMIT_WINDOW);

  if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  recentRequests.push(now);
  rateLimitMap.set(identifier, recentRequests);
  return true;
}

/**
 * Generate intelligent mock insights based on transaction analysis
 * This provides helpful insights without requiring API key
 */
function generateMockInsights(transactions: Transaction[]): AIInsights {
  // Calculate category spending
  const categoryTotals: Record<string, { total: number; count: number; transactions: Transaction[] }> = {};

  transactions.forEach(t => {
    if (!categoryTotals[t.category]) {
      categoryTotals[t.category] = { total: 0, count: 0, transactions: [] };
    }
    categoryTotals[t.category].total += t.amount;
    categoryTotals[t.category].count += 1;
    categoryTotals[t.category].transactions.push(t);
  });

  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  // Sort categories by spending
  const sortedCategories = Object.entries(categoryTotals)
    .filter(([_, data]) => data.transactions.some(t => t.type === 'Expense'))
    .sort((a, b) => b[1].total - a[1].total);

  // Generate spending patterns
  const spendingPatterns = sortedCategories.slice(0, 5).map(([category, data]) => {
    const avgAmount = data.total / data.count;
    return {
      category,
      insight: `You've spent $${data.total.toFixed(2)} on ${category} across ${data.count} transaction${data.count > 1 ? 's' : ''}, averaging $${avgAmount.toFixed(2)} per transaction.`
    };
  });

  // Detect anomalies
  const anomalies: Array<{ description: string; severity: 'low' | 'medium' | 'high' }> = [];

  // Find unusually large transactions
  const expenseTransactions = transactions.filter(t => t.type === 'Expense');
  if (expenseTransactions.length > 0) {
    const avgExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0) / expenseTransactions.length;
    const largeTransactions = expenseTransactions.filter(t => t.amount > avgExpense * 2);

    if (largeTransactions.length > 0) {
      const largest = largeTransactions.sort((a, b) => b.amount - a.amount)[0];
      anomalies.push({
        description: `Unusually large expense detected: $${largest.amount.toFixed(2)} for ${largest.description} (${largest.category}). This is ${((largest.amount / avgExpense - 1) * 100).toFixed(0)}% above your average expense.`,
        severity: largest.amount > avgExpense * 3 ? 'high' : 'medium'
      });
    }
  }

  // Check for negative balance
  if (balance < 0) {
    anomalies.push({
      description: `Your expenses ($${totalExpense.toFixed(2)}) exceed your income ($${totalIncome.toFixed(2)}) by $${Math.abs(balance).toFixed(2)}. Consider reviewing your spending habits.`,
      severity: 'high'
    });
  }

  // Generate recommendations
  const recommendations = [];

  // Recommendation based on highest spending category
  if (sortedCategories.length > 0) {
    const [topCategory, topData] = sortedCategories[0];
    const potentialSavings = (topData.total * 0.15).toFixed(2);
    recommendations.push({
      title: `Reduce ${topCategory} Spending`,
      description: `${topCategory} is your highest expense category at $${topData.total.toFixed(2)}. Look for opportunities to cut costs in this area.`,
      potentialSavings: `$${potentialSavings}/month`
    });
  }

  // Budget tracking recommendation
  recommendations.push({
    title: 'Set Category Budgets',
    description: 'Create monthly budgets for each spending category to better control your expenses and avoid overspending.',
    potentialSavings: undefined
  });

  // Emergency fund recommendation
  if (totalIncome > totalExpense) {
    const savingsRate = ((totalIncome - totalExpense) / totalIncome * 100).toFixed(1);
    recommendations.push({
      title: 'Build Emergency Fund',
      description: `You're saving ${savingsRate}% of your income. Consider allocating some savings to an emergency fund covering 3-6 months of expenses.`,
      potentialSavings: undefined
    });
  }

  // Food/dining recommendation (if applicable)
  const foodCategories = Object.entries(categoryTotals).filter(([cat]) =>
    cat.toLowerCase().includes('food') || cat.toLowerCase().includes('dining') || cat.toLowerCase().includes('restaurant')
  );
  if (foodCategories.length > 0) {
    const totalFood = foodCategories.reduce((sum, [_, data]) => sum + data.total, 0);
    recommendations.push({
      title: 'Meal Planning',
      description: `You spent $${totalFood.toFixed(2)} on food/dining. Meal planning and cooking at home can significantly reduce food costs.`,
      potentialSavings: `$${(totalFood * 0.25).toFixed(2)}/month`
    });
  }

  // Subscription audit recommendation
  recommendations.push({
    title: 'Audit Subscriptions',
    description: 'Review all recurring subscriptions and memberships. Cancel unused services to free up monthly cash flow.',
    potentialSavings: '$20-50/month'
  });

  // Track small expenses
  if (transactions.some(t => t.amount < 10)) {
    recommendations.push({
      title: 'Mind Small Expenses',
      description: 'Small purchases add up quickly. Track and reduce unnecessary small expenses like coffee, snacks, or impulse buys.',
      potentialSavings: '$30-100/month'
    });
  }

  // Generate budget suggestions
  const budgetSuggestions = sortedCategories.slice(0, 5).map(([category, data]) => {
    const current = data.total;
    const suggested = Math.round(current * 0.85 * 100) / 100; // Suggest 15% reduction

    return {
      category,
      suggested,
      current,
      reasoning: `Based on your average spending of $${current.toFixed(2)}, try reducing by 15% to $${suggested.toFixed(2)} per month.`
    };
  });

  // Generate summary
  const summaryParts = [];
  if (balance >= 0) {
    summaryParts.push(`You have a positive balance of $${balance.toFixed(2)} with $${totalIncome.toFixed(2)} in income and $${totalExpense.toFixed(2)} in expenses.`);
  } else {
    summaryParts.push(`You're spending more than you earn, with a deficit of $${Math.abs(balance).toFixed(2)}.`);
  }

  if (sortedCategories.length > 0) {
    const [topCat, topData] = sortedCategories[0];
    summaryParts.push(`Your highest spending is in ${topCat} ($${topData.total.toFixed(2)}).`);
  }

  summaryParts.push(`Focus on the recommendations below to improve your financial health.`);

  return {
    summary: summaryParts.join(' '),
    spendingPatterns,
    anomalies,
    recommendations,
    budgetSuggestions
  };
}

export async function POST(request: NextRequest) {
  try {
    // Check API key (optional - will fall back to mock if not present)
    const apiKey = process.env.ANTHROPIC_API_KEY;

    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          details: 'Please wait a moment before requesting new insights.',
        },
        { status: 429 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { transactions } = body as { transactions: Transaction[] };

    // Validate input
    if (!transactions || !Array.isArray(transactions)) {
      return NextResponse.json(
        { error: 'Invalid request', details: 'Transactions array is required' },
        { status: 400 }
      );
    }

    // Check minimum transactions
    if (transactions.length < 3) {
      return NextResponse.json(
        {
          error: 'Not enough data',
          details: 'Please add at least 3 transactions to get meaningful insights.',
        },
        { status: 400 }
      );
    }

    // Limit transaction count for performance
    if (transactions.length > 1000) {
      return NextResponse.json(
        { error: 'Too many transactions', details: 'Maximum 1000 transactions allowed' },
        { status: 400 }
      );
    }

    // If no API key, use intelligent mock insights
    if (!apiKey) {
      console.log('No API key found, generating mock insights...');
      const mockInsights = generateMockInsights(transactions);

      return NextResponse.json({
        insights: mockInsights,
        generatedAt: new Date().toISOString(),
        isMock: true, // Flag to indicate this is mock data
      });
    }

    // If API key exists, use real Anthropic API
    try {
      // Format transactions for AI
      const formattedData = formatTransactionsForAI(transactions);

      // Create AI prompt
      const prompt = `You are a friendly and insightful personal finance advisor. Analyze the following financial data and provide comprehensive insights.

${formattedData}

Please provide a detailed financial analysis in the following JSON format (respond ONLY with valid JSON, no markdown formatting):

{
  "summary": "A brief 2-3 sentence overview of the person's financial situation",
  "spendingPatterns": [
    {
      "category": "Category name",
      "insight": "Specific insight about spending in this category"
    }
  ],
  "anomalies": [
    {
      "description": "Description of unusual transaction or pattern",
      "severity": "low|medium|high"
    }
  ],
  "recommendations": [
    {
      "title": "Clear, actionable recommendation title",
      "description": "Detailed explanation of the recommendation",
      "potentialSavings": "Optional: Estimated savings (e.g., '$50/month')"
    }
  ],
  "budgetSuggestions": [
    {
      "category": "Category name",
      "suggested": 100.00,
      "current": 150.00,
      "reasoning": "Why this budget adjustment makes sense"
    }
  ]
}

Guidelines:
- Be specific and use actual numbers from the data
- Provide 3-5 spending patterns covering major categories
- Identify 0-3 anomalies (only if truly unusual)
- Give 4-6 practical, actionable recommendations
- Suggest realistic budgets for 3-5 categories
- Use encouraging, non-judgmental tone
- Focus on opportunities for improvement
- Make recommendations specific to their spending habits
- Ensure all JSON is properly formatted and valid`;

      // Call Claude API
      const anthropic = new Anthropic({ apiKey });

      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2048,
        temperature: 0.7,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      // Extract response text
      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

      if (!responseText) {
        throw new Error('Empty response from AI');
      }

      // Parse JSON response
      let insights: AIInsights;
      try {
        // Remove markdown code blocks if present
        const cleanedResponse = responseText
          .replace(/```json\n?/g, '')
          .replace(/```\n?/g, '')
          .trim();

        insights = JSON.parse(cleanedResponse);

        // Validate structure
        if (!validateAIInsights(insights)) {
          throw new Error('Invalid insights structure');
        }
      } catch (parseError) {
        console.error('Failed to parse AI response:', responseText);
        throw new Error('Failed to parse AI response as JSON');
      }

      // Return successful response
      return NextResponse.json({
        insights,
        generatedAt: new Date().toISOString(),
        isMock: false,
      });

    } catch (error) {
      console.error('AI Insights API Error:', error);

      // Handle specific Anthropic errors
      if (error instanceof Anthropic.APIError) {
        // Fall back to mock insights instead of showing error
        console.log('Anthropic API error, falling back to mock insights...');
        const mockInsights = generateMockInsights(transactions);

        return NextResponse.json({
          insights: mockInsights,
          generatedAt: new Date().toISOString(),
          isMock: true,
        });
      }

      // For other errors, also fall back to mock
      console.log('Error generating insights, falling back to mock...');
      const mockInsights = generateMockInsights(transactions);

      return NextResponse.json({
        insights: mockInsights,
        generatedAt: new Date().toISOString(),
        isMock: true,
      });
    }

  } catch (error) {
    console.error('AI Insights API Error:', error);

    // Generic error - should rarely reach here
    return NextResponse.json(
      {
        error: 'Failed to generate insights',
        details: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}
