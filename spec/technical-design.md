# Watchlist Feature - Technical Design

## File Structure

```
src/
├── context/
│   ├── WatchlistContext.tsx      # React Context provider
│   └── index.ts                  # Export all contexts
├── hooks/
│   ├── useWatchlist.ts           # Main watchlist hook
│   ├── useLocalStorage.ts        # Generic localStorage hook
│   └── index.ts                  # Export all hooks
├── components/
│   └── Watchlist/
│       ├── WatchlistButton.tsx   # Add/remove button
│       ├── WatchlistIcon.tsx     # Heart/bookmark icon
│       ├── WatchlistCounter.tsx  # Navigation counter
│       └── index.ts              # Export components
├── pages/
│   └── Watchlist/
│       ├── index.tsx             # Main watchlist page
│       ├── WatchlistGrid.tsx     # Grid layout component
│       ├── WatchlistItem.tsx     # Individual item component
│       ├── EmptyState.tsx        # Empty watchlist state
│       └── components/           # Page-specific components
├── utils/
│   ├── watchlistStorage.ts       # Storage utilities
│   ├── watchlistValidation.ts    # Data validation
│   └── constants.ts              # Watchlist constants
└── types/
    └── watchlist.ts              # TypeScript interfaces
```

## Component Specifications

### WatchlistContext.tsx
```typescript
interface WatchlistContextType {
  items: WatchlistItem[];
  isLoading: boolean;
  error: string | null;
  addToWatchlist: (item: WatchlistItem) => Promise<void>;
  removeFromWatchlist: (id: number, type: 'movie' | 'tv') => Promise<void>;
  isInWatchlist: (id: number, type: 'movie' | 'tv') => boolean;
  clearWatchlist: () => Promise<void>;
  getWatchlistCount: () => number;
}
```

### useWatchlist Hook
```typescript
interface UseWatchlistReturn {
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
```

### WatchlistButton Component Props
```typescript
interface WatchlistButtonProps {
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
```

## Integration Points

### 1. Navigation (Sidebar)
Add new navigation item:
```typescript
// src/constants/index.ts
export const navLinks: INavLink[] = [
  // ... existing links
  {
    title: "my watchlist",
    path: "/watchlist",
    icon: MdBookmark, // or similar icon
  },
];
```

### 2. Movie Card Integration
```typescript
// Modify existing MovieCard component
import { WatchlistButton } from '@/components/Watchlist';

const MovieCard = ({ movie, category }) => {
  return (
    <div className="movie-card">
      {/* Existing movie card content */}
      <WatchlistButton 
        movie={movie} 
        category={category}
        variant="heart"
        size="sm"
      />
    </div>
  );
};
```

### 3. Detail Page Integration
```typescript
// Modify Detail page component
import { WatchlistButton } from '@/components/Watchlist';

const Detail = () => {
  // ... existing code
  return (
    <section>
      {/* Existing detail content */}
      <WatchlistButton 
        movie={movie} 
        category={category}
        variant="button"
        size="lg"
        showLabel={true}
      />
    </section>
  );
};
```

### 4. Route Configuration
```typescript
// Update App.tsx routes
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/watchlist" element={<Watchlist />} />
  <Route path="/:category/:id" element={<Detail />} />
  <Route path="/:category" element={<Catalog />} />
  <Route path="*" element={<NotFound />} />
</Routes>
```

## Storage Schema

### localStorage Key: 'tmovies-watchlist'
```typescript
interface StoredWatchlist {
  version: string;          // '1.0.0' for future migrations
  items: WatchlistItem[];
  lastUpdated: string;      // ISO timestamp
  preferences?: {           // Future use
    sortBy?: string;
    viewMode?: string;
  };
}
```

### Storage Operations
```typescript
// utils/watchlistStorage.ts
export const watchlistStorage = {
  getWatchlist: (): StoredWatchlist | null => { /* ... */ },
  saveWatchlist: (watchlist: StoredWatchlist): boolean => { /* ... */ },
  addItem: (item: WatchlistItem): boolean => { /* ... */ },
  removeItem: (id: number, type: 'movie' | 'tv'): boolean => { /* ... */ },
  clearAll: (): boolean => { /* ... */ },
  isStorageAvailable: (): boolean => { /* ... */ },
  getStorageSize: (): number => { /* ... */ },
};
```

## Error Handling Strategy

### Error Types
```typescript
enum WatchlistErrorType {
  STORAGE_UNAVAILABLE = 'STORAGE_UNAVAILABLE',
  STORAGE_QUOTA_EXCEEDED = 'STORAGE_QUOTA_EXCEEDED',
  INVALID_DATA = 'INVALID_DATA',
  DUPLICATE_ITEM = 'DUPLICATE_ITEM',
  ITEM_NOT_FOUND = 'ITEM_NOT_FOUND',
}

interface WatchlistError {
  type: WatchlistErrorType;
  message: string;
  metadata?: Record<string, any>;
}
```

### Error Recovery
1. **Storage Unavailable**: Provide in-memory fallback
2. **Quota Exceeded**: Prompt user to remove items or export data
3. **Corrupt Data**: Reset to empty state with user notification
4. **Network Errors**: Graceful degradation with retry mechanism

## Testing Implementation

### Test Files Structure
```
src/
├── __tests__/
│   └── watchlist/
│       ├── WatchlistContext.test.tsx
│       ├── useWatchlist.test.ts
│       ├── WatchlistButton.test.tsx
│       ├── WatchlistPage.test.tsx
│       └── watchlistStorage.test.ts
└── utils/
    └── testUtils/
        ├── watchlistMocks.ts
        └── renderWithWatchlist.tsx
```

### Key Test Scenarios
```typescript
// Sample test structure
describe('Watchlist Functionality', () => {
  describe('Adding Items', () => {
    it('should add movie to watchlist');
    it('should add TV show to watchlist');
    it('should prevent duplicate entries');
    it('should handle storage errors gracefully');
  });

  describe('Removing Items', () => {
    it('should remove item from watchlist');
    it('should handle non-existent item removal');
  });

  describe('Persistence', () => {
    it('should persist data across browser sessions');
    it('should handle corrupted localStorage data');
  });
});
```

## Performance Considerations

### Optimization Strategies
1. **Memoization**: Memoize expensive operations and computed values
2. **Virtual Scrolling**: For large watchlists (>50 items)
3. **Lazy Loading**: Load poster images on demand
4. **Debounced Operations**: Debounce rapid add/remove actions
5. **Efficient Rendering**: Use React.memo for components

### Bundle Size Impact
- **Estimated Addition**: ~15-20KB (compressed)
- **Dependencies**: None (using existing libraries)
- **Code Splitting**: Lazy load watchlist page

## Migration Strategy

### Version Management
```typescript
// utils/watchlistMigration.ts
interface Migration {
  version: string;
  migrate: (data: any) => StoredWatchlist;
}

const migrations: Migration[] = [
  {
    version: '1.0.0',
    migrate: (data) => {
      // Initial version - no migration needed
      return data;
    }
  },
  // Future migrations...
];
```

### Data Validation
```typescript
// utils/watchlistValidation.ts
export const validateWatchlistItem = (item: any): WatchlistItem | null => {
  const schema = {
    id: 'number',
    type: ['movie', 'tv'],
    title: 'string',
    poster_path: 'string',
    dateAdded: 'string'
  };
  
  // Validation logic
  return isValid ? item as WatchlistItem : null;
};
```

This technical design provides the detailed implementation roadmap needed to build the watchlist feature systematically and testably. 