import { useContext } from 'react';
import { WatchlistContext } from '@/context/WatchlistContext';
import type { WatchlistContextType } from '@/types/watchlist';

// Custom hook to use watchlist context
export const useWatchlist = (): WatchlistContextType => {
  const context = useContext(WatchlistContext);
  
  if (context === undefined) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  
  return context;
}; 