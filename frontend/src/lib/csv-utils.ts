import { Transaction, TransactionType, TransactionCategory } from '@/types/finance';

// CSV column names (case-insensitive)
const COLUMN_MAPPINGS = {
  date: ['date', 'Date', 'DATE', 'transaction_date', 'Transaction Date'],
  description: ['description', 'Description', 'DESCRIPTION', 'desc', 'note', 'Note'],
  category: ['category', 'Category', 'CATEGORY', 'cat'],
  type: ['type', 'Type', 'TYPE', 'transaction_type', 'Transaction Type'],
  amount: ['amount', 'Amount', 'AMOUNT', 'value', 'Value'],
};

const VALID_CATEGORIES: TransactionCategory[] = [
  'Food',
  'Transport',
  'Entertainment',
  'Shopping',
  'Bills',
  'Salary',
  'Other',
];

interface CSVParseResult {
  transactions: Transaction[];
  errors: string[];
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}

interface CSVRow {
  [key: string]: string;
}

/**
 * Escape CSV value according to RFC 4180
 */
function escapeCSVValue(value: string | number): string {
  const strValue = String(value);

  // If value contains comma, quote, or newline, wrap in quotes and escape quotes
  if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n') || strValue.includes('\r')) {
    return `"${strValue.replace(/"/g, '""')}"`;
  }

  return strValue;
}

/**
 * Parse CSV value (handle quoted values with escaped quotes)
 */
function parseCSVValue(value: string): string {
  const trimmed = value.trim();

  // If wrapped in quotes, remove them and unescape quotes
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).replace(/""/g, '"');
  }

  return trimmed;
}

/**
 * Find column index by checking multiple possible names
 */
function findColumnIndex(headers: string[], possibleNames: string[]): number {
  for (const name of possibleNames) {
    const index = headers.findIndex(
      (h) => h.trim().toLowerCase() === name.toLowerCase()
    );
    if (index !== -1) return index;
  }
  return -1;
}

/**
 * Parse date string with multiple format support
 */
function parseDate(dateStr: string): Date | null {
  const cleaned = dateStr.trim();

  // Try ISO format (YYYY-MM-DD)
  const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const date = new Date(cleaned);
    if (!isNaN(date.getTime())) return date;
  }

  // Try MM/DD/YYYY
  const usMatch = cleaned.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (usMatch) {
    const [, month, day, year] = usMatch;
    const date = new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
    if (!isNaN(date.getTime())) return date;
  }

  // Try DD-MM-YYYY or DD/MM/YYYY
  const euMatch = cleaned.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (euMatch) {
    const [, day, month, year] = euMatch;
    const date = new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
    if (!isNaN(date.getTime())) return date;
  }

  // Fallback: try parsing directly
  const fallbackDate = new Date(cleaned);
  if (!isNaN(fallbackDate.getTime())) return fallbackDate;

  return null;
}

/**
 * Parse amount string (remove currency symbols and commas)
 */
function parseAmount(amountStr: string): number | null {
  const cleaned = amountStr
    .trim()
    .replace(/[$€£¥,\s]/g, '') // Remove currency symbols and commas
    .replace(/[()]/g, ''); // Remove parentheses

  const num = parseFloat(cleaned);

  if (isNaN(num) || num <= 0) return null;

  return num;
}

/**
 * Normalize transaction type
 */
function parseType(typeStr: string): TransactionType | null {
  const normalized = typeStr.trim().toLowerCase();

  if (normalized === 'income' || normalized === 'in' || normalized === 'credit') {
    return 'Income';
  }

  if (normalized === 'expense' || normalized === 'exp' || normalized === 'debit' || normalized === 'out') {
    return 'Expense';
  }

  return null;
}

/**
 * Normalize category (map to valid category or 'Other')
 */
function parseCategory(categoryStr: string): TransactionCategory {
  const normalized = categoryStr.trim();

  // Try exact match (case-insensitive)
  const match = VALID_CATEGORIES.find(
    (cat) => cat.toLowerCase() === normalized.toLowerCase()
  );

  return match || 'Other';
}

/**
 * Parse CSV line with proper handling of quoted values
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote mode
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // End of field
      result.push(parseCSVValue(current));
      current = '';
    } else {
      current += char;
    }
  }

  // Add last field
  result.push(parseCSVValue(current));

  return result;
}

/**
 * Export transactions to CSV format
 */
export function exportToCSV(transactions: Transaction[]): string {
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
  const rows = transactions.map((t) => [
    t.date,
    escapeCSVValue(t.description),
    t.category,
    t.type,
    t.amount.toFixed(2),
  ]);

  const csvLines = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ];

  return csvLines.join('\n');
}

/**
 * Trigger browser download of CSV file
 */
export function downloadCSV(csvContent: string, filename?: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().split('T')[0];

  link.setAttribute('href', url);
  link.setAttribute('download', filename || `transactions_${date}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Parse CSV file content and convert to transactions
 */
export function parseCSV(csvContent: string): CSVParseResult {
  const result: CSVParseResult = {
    transactions: [],
    errors: [],
    summary: {
      total: 0,
      successful: 0,
      failed: 0,
    },
  };

  try {
    const lines = csvContent.split(/\r?\n/).filter((line) => line.trim());

    if (lines.length === 0) {
      result.errors.push('CSV file is empty');
      return result;
    }

    // Parse headers
    const headers = parseCSVLine(lines[0]);

    if (headers.length === 0) {
      result.errors.push('CSV file has no headers');
      return result;
    }

    // Find column indices
    const dateIndex = findColumnIndex(headers, COLUMN_MAPPINGS.date);
    const amountIndex = findColumnIndex(headers, COLUMN_MAPPINGS.amount);
    const typeIndex = findColumnIndex(headers, COLUMN_MAPPINGS.type);
    const descriptionIndex = findColumnIndex(headers, COLUMN_MAPPINGS.description);
    const categoryIndex = findColumnIndex(headers, COLUMN_MAPPINGS.category);

    // Validate required columns
    if (dateIndex === -1) {
      result.errors.push('Required column "Date" not found');
      return result;
    }
    if (amountIndex === -1) {
      result.errors.push('Required column "Amount" not found');
      return result;
    }
    if (typeIndex === -1) {
      result.errors.push('Required column "Type" not found');
      return result;
    }

    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
      const rowNumber = i + 1;
      const line = lines[i].trim();

      if (!line) continue; // Skip empty lines

      result.summary.total++;

      try {
        const values = parseCSVLine(line);

        // Parse date
        const dateStr = values[dateIndex];
        const date = parseDate(dateStr);
        if (!date) {
          result.errors.push(`Row ${rowNumber}: Invalid date format "${dateStr}"`);
          result.summary.failed++;
          continue;
        }

        // Parse amount
        const amountStr = values[amountIndex];
        const amount = parseAmount(amountStr);
        if (amount === null) {
          result.errors.push(`Row ${rowNumber}: Invalid amount "${amountStr}"`);
          result.summary.failed++;
          continue;
        }

        // Parse type
        const typeStr = values[typeIndex];
        const type = parseType(typeStr);
        if (!type) {
          result.errors.push(`Row ${rowNumber}: Invalid type "${typeStr}" (must be Income or Expense)`);
          result.summary.failed++;
          continue;
        }

        // Parse optional fields
        const description = descriptionIndex !== -1 && values[descriptionIndex]
          ? values[descriptionIndex]
          : 'Imported transaction';

        const category = categoryIndex !== -1 && values[categoryIndex]
          ? parseCategory(values[categoryIndex])
          : 'Other';

        // Create transaction
        const transaction: Transaction = {
          id: `import_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          date: date.toISOString().split('T')[0],
          amount,
          type,
          description,
          category,
        };

        result.transactions.push(transaction);
        result.summary.successful++;
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        result.errors.push(`Row ${rowNumber}: ${errorMsg}`);
        result.summary.failed++;
      }
    }

    if (result.summary.total === 0) {
      result.errors.push('CSV file contains only headers, no data rows');
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(`Failed to parse CSV: ${errorMsg}`);
  }

  return result;
}

/**
 * Read file as text
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        resolve(content);
      } else {
        reject(new Error('Failed to read file as text'));
      }
    };

    reader.onerror = () => {
      reject(new Error('File reading failed'));
    };

    reader.readAsText(file);
  });
}
