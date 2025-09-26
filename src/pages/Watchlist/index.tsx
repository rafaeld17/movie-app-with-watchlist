import { Loader, Error } from '@/common';
import { useWatchlist } from '@/hooks';
import { maxWidth } from '@/styles';
import { cn } from '@/utils/helper';

const Watchlist = () => {
  const { items, isLoading, error, watchlistCount } = useWatchlist();

  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return <Error error={`Unable to load watchlist: ${error}`} />;
  }

  return (
    <div className={cn(maxWidth, "lg:mt-12 md:mt-8 sm:mt-6 xs:mt-4 mt-2")}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-50 mb-2">My Watchlist</h1>
        <p className="text-gray-300">
          {watchlistCount === 0 
            ? "Your watchlist is empty. Add some movies and TV shows to get started!" 
            : `You have ${watchlistCount} item${watchlistCount === 1 ? '' : 's'} in your watchlist.`
          }
        </p>
      </div>

      {watchlistCount === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🎬</div>
          <h2 className="text-xl text-gray-300 mb-2">Your watchlist is empty</h2>
          <p className="text-gray-400">Start browsing movies and TV shows to add them to your watchlist!</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-6 md:grid-cols-5 sm:grid-cols-4 xs:grid-cols-3 grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={`${item.type}-${item.id}`} className="group">
              <div className="aspect-[2/3] rounded-lg overflow-hidden bg-gray-800 mb-2">
                <img
                  src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-sm text-gray-300 font-medium line-clamp-2">
                {item.title}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {item.type === 'movie' ? 'Movie' : 'TV Show'} • Added {new Date(item.dateAdded).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Watchlist; 