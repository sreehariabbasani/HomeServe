import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating, onChange = null, size = 18, editable = false }) => {
  const [hoverRating, setHoverRating] = useState(0);

  const displayRating = editable ? (hoverRating || rating) : rating;

  const handleClick = (value) => {
    if (editable && onChange) {
      onChange(value);
    }
  };

  return (
    <div style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          onClick={() => handleClick(star)}
          onMouseEnter={() => editable && setHoverRating(star)}
          onMouseLeave={() => editable && setHoverRating(0)}
          style={{
            cursor: editable ? 'pointer' : 'default',
            fill: star <= displayRating ? 'var(--color-warning)' : 'transparent',
            stroke: star <= displayRating ? 'var(--color-warning)' : 'var(--text-muted)',
            opacity: star <= displayRating ? 1 : 0.4,
            transition: 'transform 0.1s ease, fill 0.1s ease'
          }}
          className={editable ? 'interactive-star' : ''}
        />
      ))}

      <style>{`
        .interactive-star:hover {
          transform: scale(1.2);
        }
      `}</style>
    </div>
  );
};

export default StarRating;
