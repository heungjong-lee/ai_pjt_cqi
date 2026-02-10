'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Transaction, TransactionFormData, DashboardSummary as SummaryData, AIInsightsResponse, AIInsightsError } from '@/types/finance';
import TransactionForm from '@/components/finance-tracker/TransactionForm';
import TransactionList from '@/components/finance-tracker/TransactionList';
import DashboardSummary from '@/components/finance-tracker/DashboardSummary';
import CategoryChart from '@/components/finance-tracker/CategoryChart';
import TimelineChart from '@/components/finance-tracker/TimelineChart';
import ActionBar from '@/components/finance-tracker/ActionBar';
import AIInsightsPanel from '@/components/finance-tracker/AIInsightsPanel';
import LoadingSkeleton from '@/components/finance-tracker/LoadingSkeleton';
import Toast, { ToastType } from '@/components/finance-tracker/Toast';
import ConfirmDialog from '@/components/finance-tracker/ConfirmDialog';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { exportToCSV, downloadCSV, parseCSV, readFileAsText } from '@/lib/csv-utils';
import { InsightsCache, getInsightsCacheKey, callAnthropicDirectly } from '@/lib/ai-utils';

// Sample initial data (only used if localStorage is empty)
const initialTransactions: Transaction[] = [
  {
    id: '1',
    amount: 3000,
    category: 'Salary',
    date: '2026-02-01',
    description: 'Monthly Salary',
    type: 'Income',
  },
  {
    id: '2',
    amount: 50.25,
    category: 'Food',
    date: '2026-02-05',
    description: 'Grocery shopping',
    type: 'Expense',
  },
  {
    id: '3',
    amount: 120,
    category: 'Bills',
    date: '2026-02-06',
    description: 'Internet bill',
    type: 'Expense',
  },
  {
    id: '4',
    amount: 45.80,
    category: 'Transport',
    date: '2026-02-07',
    description: 'Gas station',
    type: 'Expense',
  },
  {
    id: '5',
    amount: 89.99,
    category: 'Entertainment',
    date: '2026-02-08',
    description: 'Movie tickets and dinner',
    type: 'Expense',
  },
];

const STORAGE_KEY = 'finance-tracker-v1';

interface ToastState {
  message: string;
  type: ToastType;
  visible: boolean;
}

interface ConfirmDialogState {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

export default function FinanceTrackerPage() {
  // Use localStorage hook for data persistence
  const { value: transactions, setValue: setTransactions, clearValue: clearStorage, error: storageError } = useLocalStorage<Transaction[]>({
    key: STORAGE_KEY,
    initialValue: initialTransactions,
    version: 'v1',
  });

  // UI state
  const [toast, setToast] = useState<ToastState>({ message: '', type: 'info', visible: false });
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
    visible: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });
  const [isImporting, setIsImporting] = useState(false);

  // AI Insights state
  const [aiInsights, setAiInsights] = useState<AIInsightsResponse | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [showInsightsPanel, setShowInsightsPanel] = useState(false);

  // Show toast notification
  const showToast = useCallback((message: string, type: ToastType) => {
    setToast({ message, type, visible: true });
  }, []);

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  // Show storage errors
  useEffect(() => {
    if (storageError) {
      showToast(storageError, 'error');
    }
  }, [storageError, showToast]);

  // Calculate dashboard summary
  const summary: SummaryData = useMemo(() => {
    const totalIncome = transactions
      .filter((t) => t.type === 'Income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter((t) => t.type === 'Expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
    };
  }, [transactions]);

  // Get recent transactions (last 5)
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  // Add new transaction
  const handleAddTransaction = useCallback((formData: TransactionFormData) => {
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      ...formData,
    };

    setTransactions((prev) => [...prev, newTransaction]);
    showToast('Transaction added successfully', 'success');
  }, [setTransactions, showToast]);

  // Delete transaction
  const handleDeleteTransaction = useCallback((id: string) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      showToast('Transaction deleted successfully', 'success');
    }
  }, [setTransactions, showToast]);

  // Export to CSV
  const handleExportCSV = useCallback(() => {
    try {
      if (transactions.length === 0) {
        showToast('No transactions to export', 'warning');
        return;
      }

      const csvContent = exportToCSV(transactions);
      downloadCSV(csvContent);
      showToast(`Exported ${transactions.length} transactions to CSV`, 'success');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      showToast(`Failed to export CSV: ${errorMsg}`, 'error');
      console.error('Export error:', error);
    }
  }, [transactions, showToast]);

  // Import from CSV
  const handleImportCSV = useCallback(async (file: File) => {
    setIsImporting(true);

    try {
      const content = await readFileAsText(file);
      const result = parseCSV(content);

      if (result.errors.length > 0 && result.transactions.length === 0) {
        // All rows failed
        showToast(
          `Import failed: ${result.errors[0]}${result.errors.length > 1 ? ` (and ${result.errors.length - 1} more errors)` : ''}`,
          'error'
        );
        console.error('Import errors:', result.errors);
      } else if (result.transactions.length > 0) {
        // At least some succeeded
        setTransactions((prev) => [...prev, ...result.transactions]);

        if (result.errors.length > 0) {
          // Partial success
          showToast(
            `Imported ${result.summary.successful} transactions, ${result.summary.failed} failed`,
            'warning'
          );
          console.warn('Import warnings:', result.errors);
        } else {
          // Complete success
          showToast(`Successfully imported ${result.transactions.length} transactions`, 'success');
        }
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      showToast(`Failed to import CSV: ${errorMsg}`, 'error');
      console.error('Import error:', error);
    } finally {
      setIsImporting(false);
    }
  }, [setTransactions, showToast]);

  // Clear all data
  const handleClearData = useCallback(() => {
    setConfirmDialog({
      visible: true,
      title: 'Clear All Data',
      message: 'This will permanently delete all transactions. This action cannot be undone. Please type DELETE to confirm.',
      onConfirm: () => {
        clearStorage();
        showToast('All transactions have been cleared', 'success');
        setConfirmDialog((prev) => ({ ...prev, visible: false }));
        // Clear AI insights when data is cleared
        setAiInsights(null);
        InsightsCache.clear();
      },
    });
  }, [clearStorage, showToast]);

  // Get AI Insights
  const handleGetAIInsights = useCallback(async () => {
    if (transactions.length < 3) {
      showToast('Please add at least 3 transactions to get meaningful insights', 'warning');
      return;
    }

    // Check cache first
    const cacheKey = getInsightsCacheKey(transactions);
    const cachedInsights = InsightsCache.get(cacheKey);

    if (cachedInsights) {
      setAiInsights(cachedInsights);
      setShowInsightsPanel(true);
      showToast('Loaded cached insights', 'info');
      return;
    }

    setIsLoadingAI(true);

    try {
      // Call Anthropic API directly from browser
      const data = await callAnthropicDirectly(transactions);

      // Cache the results
      InsightsCache.set(cacheKey, data);

      setAiInsights(data);
      setShowInsightsPanel(true);
      showToast('AI insights generated successfully!', 'success');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unable to generate insights';
      showToast(`Failed to generate insights: ${errorMsg}`, 'error');
      console.error('AI Insights error:', error);
    } finally {
      setIsLoadingAI(false);
    }
  }, [transactions, showToast]);

  // Refresh AI Insights
  const handleRefreshAIInsights = useCallback(async () => {
    // Clear cache and regenerate
    InsightsCache.clear();
    setShowInsightsPanel(false);
    await handleGetAIInsights();
  }, [handleGetAIInsights]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 rounded-lg p-2">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Finance Tracker</h1>
              <p className="text-sm text-gray-600">Manage your personal finances with ease</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Action Bar */}
        <ActionBar
          onExportCSV={handleExportCSV}
          onImportCSV={handleImportCSV}
          onClearData={handleClearData}
          onGetAIInsights={handleGetAIInsights}
          transactionCount={transactions.length}
          isImporting={isImporting}
          isLoadingAI={isLoadingAI}
        />

        {/* Dashboard Summary */}
        <DashboardSummary summary={summary} />

        {/* Transaction Form */}
        <div className="mb-8">
          <TransactionForm onSubmit={handleAddTransaction} />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <CategoryChart transactions={transactions} />
          <TimelineChart transactions={transactions} />
        </div>

        {/* Recent Transactions Preview */}
        <div className="mb-8 bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
            <span className="text-sm text-gray-600">Last 5 transactions</span>
          </div>
          <div className="space-y-3">
            {recentTransactions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No transactions yet</p>
              </div>
            ) : (
              recentTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">
                      {transaction.type === 'Income' ? '💰' : '💸'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{transaction.description}</p>
                      <p className="text-sm text-gray-500">
                        {transaction.category} • {new Date(transaction.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <p className={`font-bold ${
                    transaction.type === 'Income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'Income' ? '+' : '-'}$
                    {transaction.amount.toFixed(2)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Full Transaction List */}
        <TransactionList
          transactions={transactions}
          onDelete={handleDeleteTransaction}
        />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            Finance Tracker © 2026 • Built with Next.js and Tailwind CSS
          </p>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast.visible && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
        />
      )}

      {/* Confirm Dialog */}
      {confirmDialog.visible && (
        <ConfirmDialog
          title={confirmDialog.title}
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog((prev) => ({ ...prev, visible: false }))}
          type="danger"
          requireExplicitConfirm={true}
          confirmPhrase="DELETE"
        />
      )}

      {/* Loading Skeleton */}
      {isLoadingAI && !showInsightsPanel && <LoadingSkeleton />}

      {/* AI Insights Panel */}
      {showInsightsPanel && aiInsights && (
        <AIInsightsPanel
          insights={aiInsights.insights}
          generatedAt={aiInsights.generatedAt}
          onClose={() => setShowInsightsPanel(false)}
          onRefresh={handleRefreshAIInsights}
          isRefreshing={isLoadingAI}
        />
      )}
    </div>
  );
}
