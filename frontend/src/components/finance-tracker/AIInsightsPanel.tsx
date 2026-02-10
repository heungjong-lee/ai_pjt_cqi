'use client';

import { useState } from 'react';
import { AIInsights, AnomalySeverity } from '@/types/finance';

interface AIInsightsPanelProps {
  insights: AIInsights;
  generatedAt: string;
  onClose: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export default function AIInsightsPanel({
  insights,
  generatedAt,
  onClose,
  onRefresh,
  isRefreshing = false,
}: AIInsightsPanelProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    patterns: true,
    anomalies: true,
    recommendations: true,
    budget: true,
  });

  const [copied, setCopied] = useState(false);

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleCopyInsights = async () => {
    const text = `
Financial Insights - ${new Date(generatedAt).toLocaleString()}

SUMMARY
${insights.summary}

SPENDING PATTERNS
${insights.spendingPatterns.map((p) => `• ${p.category}: ${p.insight}`).join('\n')}

${insights.anomalies.length > 0 ? `ANOMALIES DETECTED\n${insights.anomalies.map((a) => `• [${a.severity.toUpperCase()}] ${a.description}`).join('\n')}\n` : ''}
RECOMMENDATIONS
${insights.recommendations.map((r, i) => `${i + 1}. ${r.title}\n   ${r.description}${r.potentialSavings ? `\n   Potential Savings: ${r.potentialSavings}` : ''}`).join('\n\n')}

BUDGET SUGGESTIONS
${insights.budgetSuggestions.map((b) => `• ${b.category}: $${b.current.toFixed(2)} → $${b.suggested.toFixed(2)}\n  ${b.reasoning}`).join('\n\n')}
    `.trim();

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const getSeverityColor = (severity: AnomalySeverity) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getSeverityIcon = (severity: AnomalySeverity) => {
    switch (severity) {
      case 'high':
        return '🚨';
      case 'medium':
        return '⚠️';
      case 'low':
        return 'ℹ️';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-slideIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl">✨</div>
              <div>
                <h2 className="text-2xl font-bold">AI Financial Insights</h2>
                <p className="text-sm text-purple-100">
                  Generated {new Date(generatedAt).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50"
                title="Refresh insights"
              >
                <svg
                  className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
              <button
                onClick={handleCopyInsights}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                title="Copy to clipboard"
              >
                {copied ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                )}
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                title="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Summary */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <div className="text-3xl">💡</div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Overview</h3>
                <p className="text-gray-700 leading-relaxed">{insights.summary}</p>
              </div>
            </div>
          </div>

          {/* Spending Patterns */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleSection('patterns')}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">📊</span>
                <h3 className="text-lg font-bold text-gray-900">Spending Patterns</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform ${expandedSections.patterns ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {expandedSections.patterns && (
              <div className="p-4 pt-0 space-y-3">
                {insights.spendingPatterns.map((pattern, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">{pattern.category}</h4>
                        <p className="text-sm text-gray-700">{pattern.insight}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Anomalies */}
          {insights.anomalies.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection('anomalies')}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🔍</span>
                  <h3 className="text-lg font-bold text-gray-900">Anomalies Detected</h3>
                  <span className="bg-red-100 text-red-800 text-xs font-semibold px-2 py-1 rounded-full">
                    {insights.anomalies.length}
                  </span>
                </div>
                <svg
                  className={`w-5 h-5 text-gray-500 transition-transform ${expandedSections.anomalies ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedSections.anomalies && (
                <div className="p-4 pt-0 space-y-3">
                  {insights.anomalies.map((anomaly, index) => (
                    <div
                      key={index}
                      className={`border rounded-lg p-4 ${getSeverityColor(anomaly.severity)}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-xl">{getSeverityIcon(anomaly.severity)}</span>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold uppercase">{anomaly.severity} Priority</span>
                          </div>
                          <p className="text-sm">{anomaly.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Recommendations */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleSection('recommendations')}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">💰</span>
                <h3 className="text-lg font-bold text-gray-900">Money-Saving Tips</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform ${expandedSections.recommendations ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {expandedSections.recommendations && (
              <div className="p-4 pt-0 space-y-4">
                {insights.recommendations.map((rec, index) => (
                  <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 mb-2">{rec.title}</h4>
                        <p className="text-sm text-gray-700 mb-2">{rec.description}</p>
                        {rec.potentialSavings && (
                          <div className="flex items-center gap-2 text-sm font-semibold text-green-700">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                              />
                            </svg>
                            <span>Potential Savings: {rec.potentialSavings}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Budget Suggestions */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleSection('budget')}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎯</span>
                <h3 className="text-lg font-bold text-gray-900">Budget Suggestions</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform ${expandedSections.budget ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {expandedSections.budget && (
              <div className="p-4 pt-0 space-y-4">
                {insights.budgetSuggestions.map((budget, index) => {
                  const difference = budget.current - budget.suggested;
                  const percentChange = ((difference / budget.current) * 100).toFixed(0);
                  const isReduction = difference > 0;

                  return (
                    <div key={index} className="bg-gray-50 rounded-lg p-4">
                      <div className="mb-3">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-gray-900">{budget.category}</h4>
                          <span
                            className={`text-sm font-semibold ${isReduction ? 'text-green-600' : 'text-blue-600'}`}
                          >
                            {isReduction ? '↓' : '↑'} {Math.abs(Number(percentChange))}%
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm mb-2">
                          <div>
                            <span className="text-gray-600">Current: </span>
                            <span className="font-semibold text-gray-900">${budget.current.toFixed(2)}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Suggested: </span>
                            <span className="font-semibold text-blue-600">${budget.suggested.toFixed(2)}</span>
                          </div>
                        </div>
                        {/* Progress bar */}
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${Math.min((budget.suggested / budget.current) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                      <p className="text-sm text-gray-700">{budget.reasoning}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-200 p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>Insights powered by Claude AI</span>
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
