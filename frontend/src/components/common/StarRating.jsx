import { FiStar } from 'react-icons/fi';

export default function StarRating({ rating = 0, max = 5, size = 14 }) {
  return (
    <div className="stars">
      {Array.from({ length: max }).map((_, i) => (
        <FiStar
          key={i}
          size={size}
          fill={i < Math.round(rating) ? '#f59e0b' : 'none'}
          color={i < Math.round(rating) ? '#f59e0b' : 'var(--gray-300)'}
        />
      ))}
    </div>
  );
}
