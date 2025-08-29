import React, { useState } from 'react';
import { StarIcon } from './icons/Icons';

interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  size?: 'sm' | 'lg';
}

const StarRating: React.FC<StarRatingProps> = ({ rating = 0, onRatingChange, size = 'lg' }) => {
  const [hoverRating, setHoverRating] = useState(0);
  const isInteractive = !!onRatingChange;

  const starSize = size === 'sm' ? 'w-4 h-4' : 'w-6 h-6';

  const handleRatingClick = (star: number) => {
    if (onRatingChange) {
      onRatingChange(star);
    }
  };

  return (
    <div className={`flex items-center gap-1 ${isInteractive ? '' : 'pointer-events-none'}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => handleRatingClick(star)}
          onMouseEnter={() => isInteractive && setHoverRating(star)}
          onMouseLeave={() => isInteractive && setHoverRating(0)}
          className="p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
          aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
        >
          <StarIcon
            className={`${starSize} transition-colors ${
              (hoverRating || rating) >= star
                ? 'text-yellow-400'
                : 'text-gray-300 dark:text-gray-600'
            }`}
          />
        </button>
      ))}
    </div>
  );
};

export default StarRating;
