# Personal Finance Tracker

A comprehensive personal finance management application built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

### 1. Dashboard Overview
- **Summary Cards**: Display total income, total expenses, and current balance
- **Visual Indicators**: Color-coded cards (green for income, red for expenses, blue/orange for balance)
- **Balance Alert**: Warning when expenses exceed income

### 2. Transaction Management
- **Add Transactions**: Form to create new income/expense entries
  - Amount (with decimal support)
  - Category selection (Food, Transport, Entertainment, Shopping, Bills, Salary, Other)
  - Date picker
  - Description text field
  - Transaction type toggle (Income/Expense)
- **Delete Transactions**: Remove entries with confirmation dialog
- **Recent Transactions Preview**: Quick view of the last 5 transactions

### 3. Advanced Filtering & Sorting
- **Filter by Category**: Quick filter buttons for all categories
- **Filter by Type**: Show all, income only, or expenses only
- **Sort Options**:
  - By Date (newest/oldest)
  - By Amount (highest/lowest)
  - By Category (alphabetical)
- **Dynamic Results**: Real-time display of filtered transaction count

### 4. Interactive Charts
- **Category Pie Chart**:
  - Visual breakdown of spending by category
  - Percentage labels
  - Interactive tooltips with exact amounts
  - Color-coded categories
  - Detailed breakdown list below chart

- **Timeline Bar Chart**:
  - Income vs Expenses over time (last 14 days)
  - Side-by-side comparison bars
  - Hover tooltips with exact amounts
  - Summary stats for displayed period

### 5. AI-Powered Insights ✨ (Works Automatically!)
- **Intelligent Analysis**: Smart local analysis of your spending patterns
- **Personalized Recommendations**: Get actionable money-saving tips based on your actual data
- **Spending Patterns**: Category-wise insights into your financial habits
- **Anomaly Detection**: Identify unusual transactions with severity levels
- **Budget Suggestions**: Data-driven budget allocations per category
- **Smart Caching**: Insights cached for 1 hour to optimize performance
- **Beautiful UI**: Modern modal design with collapsible sections
- **Export & Share**: Copy insights to clipboard for easy sharing
- **No Setup Required**: Works out-of-the-box without any configuration
- **No CORS Issues**: Uses Next.js API route to avoid browser restrictions
- **Optional Real AI**: Can upgrade to Claude API for enhanced insights (see below)

### 6. Responsive Design
- **Mobile-First**: Fully responsive layout
- **Touch-Friendly**: Large tap targets and smooth interactions
- **Adaptive Grid**: Adjusts from 1 to 3 columns based on screen size
- **Clean UI**: Modern design with proper spacing and typography

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **AI**: Anthropic Claude 3.5 Sonnet API
- **State Management**: React Hooks (useState, useMemo, useCallback)
- **Icons**: SVG inline icons and emoji

## File Structure

```
frontend/src/
├── app/
│   ├── api/
│   │   └── ai-insights/
│   │       └── route.ts                # AI insights API endpoint
│   ├── finance-tracker/
│   │   └── page.tsx                    # Main dashboard page
│   └── page.tsx                        # Home page with link
├── components/
│   └── finance-tracker/
│       ├── ActionBar.tsx               # Action buttons (export, import, AI)
│       ├── AIInsightsPanel.tsx         # AI insights modal display
│       ├── CategoryChart.tsx           # Pie chart for spending by category
│       ├── ConfirmDialog.tsx           # Confirmation dialog component
│       ├── DashboardSummary.tsx        # Summary cards
│       ├── TimelineChart.tsx           # Bar chart for income vs expenses
│       ├── Toast.tsx                   # Toast notification component
│       ├── TransactionForm.tsx         # Add transaction form
│       ├── TransactionItem.tsx         # Individual transaction card
│       └── TransactionList.tsx         # List with filtering/sorting
├── hooks/
│   └── useLocalStorage.ts              # LocalStorage persistence hook
├── lib/
│   ├── ai-utils.ts                     # AI utility functions and caching
│   ├── csv-utils.ts                    # CSV import/export utilities
│   └── finance-utils.ts                # Finance utility functions
└── types/
    └── finance.ts                      # TypeScript type definitions
```

## Component Architecture

### Main Page (`page.tsx`)
- Manages application state (transactions array)
- Calculates summary statistics using `useMemo`
- Provides callbacks for add/delete operations
- Orchestrates all child components

### Components

1. **DashboardSummary**: Displays 3 summary cards
2. **TransactionForm**: Controlled form with validation
3. **CategoryChart**: Recharts pie chart with legend
4. **TimelineChart**: Recharts bar chart with date grouping
5. **TransactionList**: Includes filtering, sorting, and list rendering
6. **TransactionItem**: Individual transaction display with delete button

## Data Flow

1. **Initial State**: Sample transactions loaded on mount
2. **Add Transaction**: Form submission → Generate ID → Add to state
3. **Delete Transaction**: Confirmation → Filter state by ID
4. **Filtering/Sorting**: Pure functions with `useMemo` for performance
5. **Summary Calculation**: Derived from transactions using `useMemo`

## Key Features Implementation

### Performance Optimization
- `useMemo` for expensive calculations (filtering, sorting, summaries)
- `useCallback` for stable function references
- Recharts lazy loading and code splitting

### User Experience
- Smooth transitions and hover effects
- Empty state handling
- Confirmation dialogs for destructive actions
- Form reset after submission
- Loading states (future API integration ready)

### Type Safety
- Complete TypeScript coverage
- Strict type checking
- Interface definitions for all data structures

## Styling Approach

- **Utility-First**: Tailwind CSS classes only
- **Consistent Spacing**: Using Tailwind spacing scale
- **Color System**: Semantic color usage
  - Green: Income/positive
  - Red: Expense/negative
  - Blue: Primary actions
  - Gray: Neutral elements
- **Responsive Breakpoints**: md, lg prefixes

## Future Enhancements

- Backend API integration
- LocalStorage persistence
- Export to CSV/PDF
- Budget tracking and alerts
- Recurring transaction support
- Multi-currency support
- Data visualization improvements
- Search functionality
- Category customization

## Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start the Development Server

```bash
npm run dev
```

Navigate to http://localhost:3000

**Note**: AI insights work automatically without any configuration required!

### 3. (Optional) Upgrade to Real AI Insights

By default, the app uses intelligent local analysis. To get enhanced AI-powered insights from Claude:

1. Get an API key from [console.anthropic.com](https://console.anthropic.com/)
2. Create `.env.local` in the `frontend` directory:
   ```bash
   ANTHROPIC_API_KEY=your-key-here
   ```
3. Restart the dev server

The app will automatically use Claude API when available, otherwise falls back to smart mock insights.

## Usage

1. Click "Finance Tracker" to access the application

2. Add transactions using the form
   - Enter amount, select category, choose date
   - Add description and select type (Income/Expense)

3. View analytics in the dashboard
   - Summary cards show totals and balance
   - Category pie chart shows spending breakdown
   - Timeline chart displays income vs expenses

4. Filter and sort transactions
   - Use category filters
   - Sort by date, amount, or category
   - Filter by transaction type

5. Manage your data
   - Export transactions to CSV
   - Import transactions from CSV
   - Clear all data (with confirmation)

6. Get AI insights (works automatically!)
   - Click "✨ Get AI Insights" button
   - AI analyzes at least 3 transactions
   - View personalized recommendations
   - See budget suggestions and anomaly detection
   - Copy insights to clipboard
   - Refresh for updated analysis

## AI Insights Feature Details

### How It Works

1. **Request Flow**: To avoid CORS issues, the app uses a Next.js API route:
   - Frontend calls `/api/ai-insights` (same origin, no CORS)
   - API route checks for ANTHROPIC_API_KEY environment variable
   - If present: calls real Claude API for enhanced insights
   - If absent: generates intelligent mock insights locally

2. **Local Analysis** (Default): Smart algorithms analyze your data:
   - Calculates spending totals by category
   - Identifies highest spending categories
   - Detects anomalies (transactions > 2x average)
   - Generates realistic budget suggestions (15% reduction targets)
   - Provides actionable recommendations based on patterns
   - All analysis happens instantly, no API calls needed

3. **Real AI Analysis** (Optional): When API key is configured:
   - Claude 3.5 Sonnet analyzes your financial patterns
   - Provides more nuanced and contextual insights
   - Better understanding of spending behavior
   - More personalized recommendations

4. **Insight Output**: Both modes provide:
   - **Summary**: Overall financial health assessment
   - **Spending Patterns**: Category-specific insights
   - **Anomalies**: Unusual transactions flagged by severity
   - **Recommendations**: 4-6 actionable money-saving tips
   - **Budget Suggestions**: Realistic budget allocations

5. **Smart Caching**: Insights are cached for 1 hour to:
   - Improve response time
   - Minimize redundant analysis
   - Enhance user experience

### Why This Architecture?

**Problem**: Direct browser calls to `api.anthropic.com` are blocked by CORS policy
**Solution**: Use Next.js API route as proxy (same-origin request)
**Benefits**:
- No CORS errors in browser console
- Works without configuration (mock insights)
- Optional upgrade to real AI (just add API key)
- Graceful fallback if API fails
- Better error handling

### Troubleshooting

**"Not enough data" message**
- Add at least 3 transactions before requesting insights
- More transactions (10+) provide better analysis

**"Too many requests" message**
- API rate limiting in effect (5 requests per minute)
- Wait a moment before requesting new insights
- Use cached insights when available

**Insights not loading**
- Check browser console for errors
- Verify Next.js dev server is running
- Try refreshing the page

**Insights seem outdated**
- Click the refresh button in the insights panel
- This clears the cache and generates new analysis

**Want better insights?**
- Add ANTHROPIC_API_KEY to `.env.local` (see setup above)
- Restart dev server
- Click "Get AI Insights" to use real Claude API

## Notes

- Uses localStorage for data persistence (survives page refresh)
- Sample data included for first-time users
- AI insights work automatically without any setup (uses smart local analysis)
- Optional upgrade to real Claude API by adding ANTHROPIC_API_KEY
- Most components are client-side rendered ('use client')
- API routes used for AI features to avoid CORS issues
