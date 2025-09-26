import { useState } from 'react';
import { AiOutlineHeart, AiFillHeart } from 'react-icons/ai';

import { useWatchlist } from '@/hooks';
import { cn } from '@/utils/helper';
import type { WatchlistButtonProps, WatchlistItem } from '@/types/watchlist';

const WatchlistButton: React.FC<WatchlistButtonProps> = ({
  movie,
  category,
  variant = 'heart',
  size = 'md',
  className,
  showLabel = false
}) => {
  // Hooks
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();
  const [isLoading, setIsLoading] = useState(false);

  // Computed values
  const isInList = isInWatchlist(movie.id, category);
  
  // Event handlers
  const handleToggle = async (event: React.MouseEvent) => {
    // Prevent the click from bubbling up to parent elements (like Link)
    event.preventDefault();
    event.stopPropagation();
    
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      if (isInList) {
        await removeFromWatchlist(movie.id, category);
      } else {
        // Create watchlist item from movie data
        const watchlistItem: WatchlistItem = {
          id: movie.id,
          type: category,
          title: movie.title || movie.name || 'Unknown Title',
          name: movie.name,
          poster_path: movie.poster_path,
          release_date: movie.release_date,
          first_air_date: movie.first_air_date,
          dateAdded: new Date().toISOString()
        };
        
        await addToWatchlist(watchlistItem);
      }
    } catch (error) {
      console.error('Watchlist operation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Conditional styling with cn() utility
  const buttonClasses = cn(
    'transition-all duration-300 flex items-center justify-center',
    'hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    // Size variants
    size === 'sm' && 'w-6 h-6',
    size === 'md' && 'w-8 h-8', 
    size === 'lg' && 'w-10 h-10',
    // Variant styles
    variant === 'button' && 'px-3 py-1.5 rounded-md bg-gray-800 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600',
    variant === 'button' && showLabel && 'w-auto gap-2',
    isLoading && 'opacity-50 pointer-events-none',
    className
  );

  const iconClasses = cn(
    'transition-colors duration-300',
    size === 'sm' && 'w-4 h-4',
    size === 'md' && 'w-5 h-5',
    size === 'lg' && 'w-6 h-6',
    isInList ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
  );

  // Render JSX
  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      aria-label={isInList ? 'Remove from watchlist' : 'Add to watchlist'}
      className={buttonClasses}
    >
      {isInList ? (
        <AiFillHeart className={iconClasses} aria-hidden="true" />
      ) : (
        <AiOutlineHeart className={iconClasses} aria-hidden="true" />
      )}
      
      {showLabel && variant === 'button' && (
        <span className="text-sm font-medium text-gray-300">
          {isInList ? 'Remove from Watchlist' : 'Add to Watchlist'}
        </span>
      )}
    </button>
  );
};

export default WatchlistButton; 