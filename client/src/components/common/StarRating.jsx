import React, { useState, useId } from 'react';

const StarRating = ({ rating = 0, maxStars = 5, size = 'md', interactive = false, onRate }) => {
  const [hovered, setHovered] = useState(0);
  const uid = useId();
  const gradId = `half-${uid.replace(/:/g, '')}`;
  const sizes = { sm: 'w-3 h-3', md: 'w-5 h-5', lg: 'w-6 h-6' };

  const handleClick = (star) => {
    if (interactive && onRate) onRate(star);
  };

  const displayRating = interactive && hovered ? hovered : rating;

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxStars }, (_, i) => {
        const star = i + 1;
        const filled = star <= Math.floor(displayRating);
        const halfFilled = !filled && star <= displayRating + 0.5 && displayRating % 1 !== 0;
        const Tag = interactive ? 'button' : 'span';

        return (
          <Tag
            key={i}
            type={interactive ? 'button' : undefined}
            onClick={() => handleClick(star)}
            onMouseEnter={() => interactive && setHovered(star)}
            onMouseLeave={() => interactive && setHovered(0)}
            className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
          >
            <svg
              className={`${sizes[size]} ${filled || halfFilled ? 'text-yellow-400' : 'text-gray-200'} transition-colors`}
              fill={filled ? 'currentColor' : halfFilled ? `url(#${gradId})` : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {halfFilled && (
                <defs>
                  <linearGradient id={gradId}>
                    <stop offset="50%" stopColor="currentColor" />
                    <stop offset="50%" stopColor="transparent" />
                  </linearGradient>
                </defs>
              )}
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={filled ? 0 : 1.5}
                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
              />
            </svg>
          </Tag>
        );
      })}
    </div>
  );
};

export default StarRating;
