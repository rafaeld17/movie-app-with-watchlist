import { createContext, useReducer, useEffect, ReactNode } from 'react';
import type { WatchlistContextType, WatchlistState, WatchlistItem } from '@/types/watchlist';
import { watchlistStorage } from '@/utils/watchlistStorage';

// Action types
type WatchlistAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'LOAD_ITEMS'; payload: WatchlistItem[] }
  | { type: 'ADD_ITEM'; payload: WatchlistItem }
  | { type: 'REMOVE_ITEM'; payload: { id: number; type: 'movie' | 'tv' } }
  | { type: 'CLEAR_ALL' };

// Initial state
const initialState: WatchlistState = {
  items: [],
  isLoading: false,
  error: null,
};

// Reducer function
const watchlistReducer = (state: WatchlistState, action: WatchlistAction): WatchlistState => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case 'LOAD_ITEMS':
      return {
        ...state,
        items: action.payload,
        isLoading: false,
        error: null,
      };

    case 'ADD_ITEM':
      return {
        ...state,
        items: [...state.items, action.payload],
        error: null,
      };

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(
          item => !(item.id === action.payload.id && item.type === action.payload.type)
        ),
        error: null,
      };

    case 'CLEAR_ALL':
      return {
        ...state,
        items: [],
        error: null,
      };

    default:
      return state;
  }
};

// Create context
export const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

// Provider component
interface WatchlistProviderProps {
  children: ReactNode;
}

export const WatchlistProvider: React.FC<WatchlistProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(watchlistReducer, initialState);

  // Load watchlist on mount
  useEffect(() => {
    const loadWatchlist = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      try {
        const storedWatchlist = watchlistStorage.getWatchlist();
        if (storedWatchlist) {
          dispatch({ type: 'LOAD_ITEMS', payload: storedWatchlist.items });
        } else {
          dispatch({ type: 'LOAD_ITEMS', payload: [] });
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load watchlist';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
      }
    };

    loadWatchlist();
  }, []);

  // Add item to watchlist
  const addToWatchlist = async (item: WatchlistItem): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const error = watchlistStorage.addItem(item);
      
      if (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
        return;
      }
      
      dispatch({ type: 'ADD_ITEM', payload: item });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to add item to watchlist';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Remove item from watchlist
  const removeFromWatchlist = async (id: number, type: 'movie' | 'tv'): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const error = watchlistStorage.removeItem(id, type);
      
      if (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
        return;
      }
      
      dispatch({ type: 'REMOVE_ITEM', payload: { id, type } });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to remove item from watchlist';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Toggle item in watchlist
  const toggleWatchlist = async (item: WatchlistItem): Promise<void> => {
    const isInList = isInWatchlist(item.id, item.type);
    
    if (isInList) {
      await removeFromWatchlist(item.id, item.type);
    } else {
      await addToWatchlist(item);
    }
  };

  // Check if item is in watchlist
  const isInWatchlist = (id: number, type: 'movie' | 'tv'): boolean => {
    return state.items.some(item => item.id === id && item.type === type);
  };

  // Clear all items
  const clearWatchlist = async (): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const error = watchlistStorage.clearAll();
      
      if (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
        return;
      }
      
      dispatch({ type: 'CLEAR_ALL' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to clear watchlist';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Context value
  const contextValue: WatchlistContextType = {
    items: state.items,
    isLoading: state.isLoading,
    error: state.error,
    addToWatchlist,
    removeFromWatchlist,
    toggleWatchlist,
    isInWatchlist,
    clearWatchlist,
    watchlistCount: state.items.length,
  };

  return (
    <WatchlistContext.Provider value={contextValue}>
      {children}
    </WatchlistContext.Provider>
  );
}; 