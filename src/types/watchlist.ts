// Watchlist feature type definitions

export interface WatchlistItem {
  id: number;           // TMDB ID
  type: 'movie' | 'tv'; // Content type
  title: string;        // Movie title or TV show name
  name?: string;        // TV show name (alternative)
  poster_path: string;  // Poster image path
  release_date?: string;// Release date
  first_air_date?: string; // TV show air date
  dateAdded: string;    // ISO timestamp when added
  genres?: number[];    // Genre IDs (optional)
}

export interface WatchlistState {
  items: WatchlistItem[];
  isLoading: boolean;
  error: string | null;
}

export interface WatchlistContextType {
  items: WatchlistItem[];
  isLoading: boolean;
  error: string | null;
  addToWatchlist: (item: WatchlistItem) => Promise<void>;
  removeFromWatchlist: (id: number, type: 'movie' | 'tv') => Promise<void>;
  toggleWatchlist: (item: WatchlistItem) => Promise<void>;
  isInWatchlist: (id: number, type: 'movie' | 'tv') => boolean;
  clearWatchlist: () => Promise<void>;
  watchlistCount: number;
}

export interface StoredWatchlist {
  version: string;          // '1.0.0' for future migrations
  items: WatchlistItem[];
  lastUpdated: string;      // ISO timestamp
  preferences?: {           // Future use
    sortBy?: string;
    viewMode?: string;
  };
}

export interface WatchlistButtonProps {
  movie: {
    id: number;
    title?: string;
    name?: string;
    poster_path: string;
    release_date?: string;
    first_air_date?: string;
  };
  category: 'movie' | 'tv';
  variant?: 'icon' | 'button' | 'heart';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showLabel?: boolean;
}

export enum WatchlistErrorType {
  STORAGE_UNAVAILABLE = 'STORAGE_UNAVAILABLE',
  STORAGE_QUOTA_EXCEEDED = 'STORAGE_QUOTA_EXCEEDED',
  INVALID_DATA = 'INVALID_DATA',
  DUPLICATE_ITEM = 'DUPLICATE_ITEM',
  ITEM_NOT_FOUND = 'ITEM_NOT_FOUND',
}

export interface WatchlistError {
  type: WatchlistErrorType;
  message: string;
  metadata?: Record<string, any>;
} 