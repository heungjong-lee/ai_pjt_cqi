import { useState, useEffect, useCallback } from 'react';

const STORAGE_VERSION = 'v1';

interface UseLocalStorageOptions<T> {
  key: string;
  initialValue: T;
  version?: string;
}

interface StorageData<T> {
  version: string;
  data: T;
  timestamp: number;
}

/**
 * Custom hook for localStorage with versioning and error handling
 * @param key - Storage key
 * @param initialValue - Default value if no stored data exists
 * @param version - Data version for migrations (default: 'v1')
 */
export function useLocalStorage<T>({
  key,
  initialValue,
  version = STORAGE_VERSION,
}: UseLocalStorageOptions<T>) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      if (!item) {
        return initialValue;
      }

      const parsed: StorageData<T> = JSON.parse(item);

      // Version check - if version mismatch, use initial value
      if (parsed.version !== version) {
        console.warn(
          `localStorage version mismatch for key "${key}". Expected: ${version}, Found: ${parsed.version}`
        );
        return initialValue;
      }

      return parsed.data;
    } catch (error) {
      console.error(`Error reading from localStorage (key: "${key}"):`, error);
      // Handle corrupted data
      if (error instanceof SyntaxError) {
        console.warn('Corrupted data detected, clearing localStorage entry');
        try {
          window.localStorage.removeItem(key);
        } catch (removeError) {
          console.error('Failed to clear corrupted data:', removeError);
        }
      }
      return initialValue;
    }
  });

  const [error, setError] = useState<string | null>(null);

  // Save to localStorage
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        setError(null);

        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);

        if (typeof window !== 'undefined') {
          const storageData: StorageData<T> = {
            version,
            data: valueToStore,
            timestamp: Date.now(),
          };

          window.localStorage.setItem(key, JSON.stringify(storageData));
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';

        // Handle quota exceeded
        if (errorMessage.includes('quota') || errorMessage.includes('QuotaExceededError')) {
          setError('Storage quota exceeded. Please clear some data.');
          console.error('localStorage quota exceeded:', error);
        }
        // Handle localStorage disabled
        else if (errorMessage.includes('access') || errorMessage.includes('SecurityError')) {
          setError('localStorage is disabled or not accessible.');
          console.error('localStorage access error:', error);
        }
        // Generic error
        else {
          setError(`Failed to save data: ${errorMessage}`);
          console.error(`Error writing to localStorage (key: "${key}"):`, error);
        }
      }
    },
    [key, storedValue, version]
  );

  // Clear from localStorage
  const clearValue = useCallback(() => {
    try {
      setError(null);
      setStoredValue(initialValue);

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setError(`Failed to clear data: ${errorMessage}`);
      console.error(`Error clearing localStorage (key: "${key}"):`, error);
    }
  }, [key, initialValue]);

  // Get raw storage info
  const getStorageInfo = useCallback((): {
    exists: boolean;
    version: string | null;
    timestamp: number | null;
  } => {
    if (typeof window === 'undefined') {
      return { exists: false, version: null, timestamp: null };
    }

    try {
      const item = window.localStorage.getItem(key);
      if (!item) {
        return { exists: false, version: null, timestamp: null };
      }

      const parsed: StorageData<T> = JSON.parse(item);
      return {
        exists: true,
        version: parsed.version,
        timestamp: parsed.timestamp,
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return { exists: true, version: null, timestamp: null };
    }
  }, [key]);

  // Sync state with localStorage changes in other tabs
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key !== key) {
        return;
      }

      try {
        if (e.newValue === null) {
          setStoredValue(initialValue);
        } else {
          const parsed: StorageData<T> = JSON.parse(e.newValue);
          if (parsed.version === version) {
            setStoredValue(parsed.data);
          }
        }
      } catch (error) {
        console.error('Error syncing localStorage change:', error);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, initialValue, version]);

  return {
    value: storedValue,
    setValue,
    clearValue,
    error,
    getStorageInfo,
  };
}
