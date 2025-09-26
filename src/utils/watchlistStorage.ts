import type { WatchlistItem, StoredWatchlist, WatchlistError } from '@/types/watchlist';
import { WatchlistErrorType } from '@/types/watchlist';

const WATCHLIST_KEY = 'tmovies-watchlist';
const CURRENT_VERSION = '1.0.0';

// Storage availability check
export const isStorageAvailable = (): boolean => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
};

// Get stored data with error handling
const getStoredData = <T>(key: string): T | null => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

// Save data with error handling
const saveData = (key: string, data: any): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
};

// Create error object
const createError = (type: WatchlistErrorType, message: string, metadata?: Record<string, any>): WatchlistError => ({
  type,
  message,
  metadata
});

// Initialize empty watchlist
const createEmptyWatchlist = (): StoredWatchlist => ({
  version: CURRENT_VERSION,
  items: [],
  lastUpdated: new Date().toISOString()
});

// Validate watchlist item
const validateWatchlistItem = (item: any): WatchlistItem | null => {
  if (!item || typeof item !== 'object') return null;
  
  const { id, type, title, name, poster_path, dateAdded } = item;
  
  if (
    typeof id !== 'number' ||
    (type !== 'movie' && type !== 'tv') ||
    (typeof title !== 'string' && typeof name !== 'string') ||
    typeof poster_path !== 'string' ||
    typeof dateAdded !== 'string'
  ) {
    return null;
  }
  
  return item as WatchlistItem;
};

// Main storage operations
export const watchlistStorage = {
  // Get watchlist from storage
  getWatchlist: (): StoredWatchlist | null => {
    if (!isStorageAvailable()) {
      return null;
    }
    
    const stored = getStoredData<StoredWatchlist>(WATCHLIST_KEY);
    if (!stored || !Array.isArray(stored.items)) {
      return createEmptyWatchlist();
    }
    
    // Validate items
    const validItems = stored.items
      .map(validateWatchlistItem)
      .filter((item): item is WatchlistItem => item !== null);
    
    return {
      ...stored,
      items: validItems,
      version: stored.version || CURRENT_VERSION
    };
  },

  // Save complete watchlist
  saveWatchlist: (watchlist: StoredWatchlist): WatchlistError | null => {
    if (!isStorageAvailable()) {
      return createError(
        WatchlistErrorType.STORAGE_UNAVAILABLE,
        'localStorage is not available'
      );
    }
    
    try {
      const success = saveData(WATCHLIST_KEY, {
        ...watchlist,
        lastUpdated: new Date().toISOString()
      });
      
      if (!success) {
        return createError(
          WatchlistErrorType.STORAGE_QUOTA_EXCEEDED,
          'Failed to save watchlist - storage quota may be exceeded'
        );
      }
      
      return null;
    } catch (error) {
      return createError(
        WatchlistErrorType.STORAGE_QUOTA_EXCEEDED,
        'Failed to save watchlist',
        { error: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  },

  // Add item to watchlist
  addItem: (item: WatchlistItem): WatchlistError | null => {
    const current = watchlistStorage.getWatchlist();
    if (!current) {
      return createError(
        WatchlistErrorType.STORAGE_UNAVAILABLE,
        'Unable to access watchlist storage'
      );
    }
    
    // Check for duplicates
    const exists = current.items.some(
      existingItem => existingItem.id === item.id && existingItem.type === item.type
    );
    
    if (exists) {
      return createError(
        WatchlistErrorType.DUPLICATE_ITEM,
        'Item already exists in watchlist',
        { id: item.id, type: item.type }
      );
    }
    
    const updatedWatchlist: StoredWatchlist = {
      ...current,
      items: [...current.items, { ...item, dateAdded: new Date().toISOString() }]
    };
    
    return watchlistStorage.saveWatchlist(updatedWatchlist);
  },

  // Remove item from watchlist
  removeItem: (id: number, type: 'movie' | 'tv'): WatchlistError | null => {
    const current = watchlistStorage.getWatchlist();
    if (!current) {
      return createError(
        WatchlistErrorType.STORAGE_UNAVAILABLE,
        'Unable to access watchlist storage'
      );
    }
    
    const itemExists = current.items.some(
      item => item.id === id && item.type === type
    );
    
    if (!itemExists) {
      return createError(
        WatchlistErrorType.ITEM_NOT_FOUND,
        'Item not found in watchlist',
        { id, type }
      );
    }
    
    const updatedWatchlist: StoredWatchlist = {
      ...current,
      items: current.items.filter(item => !(item.id === id && item.type === type))
    };
    
    return watchlistStorage.saveWatchlist(updatedWatchlist);
  },

  // Check if item is in watchlist
  isInWatchlist: (id: number, type: 'movie' | 'tv'): boolean => {
    const current = watchlistStorage.getWatchlist();
    if (!current) return false;
    
    return current.items.some(item => item.id === id && item.type === type);
  },

  // Clear all items
  clearAll: (): WatchlistError | null => {
    if (!isStorageAvailable()) {
      return createError(
        WatchlistErrorType.STORAGE_UNAVAILABLE,
        'localStorage is not available'
      );
    }
    
    const emptyWatchlist = createEmptyWatchlist();
    return watchlistStorage.saveWatchlist(emptyWatchlist);
  },

  // Get storage size (approximate)
  getStorageSize: (): number => {
    if (!isStorageAvailable()) return 0;
    
    try {
      const data = localStorage.getItem(WATCHLIST_KEY);
      return data ? new Blob([data]).size : 0;
    } catch {
      return 0;
    }
  },

  // Get items count
  getItemsCount: (): number => {
    const current = watchlistStorage.getWatchlist();
    return current ? current.items.length : 0;
  }
}; 