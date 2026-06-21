import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
}

export default function StarRating({
  rating,
  maxStars = 5,
  size = 18,
  interactive = false,
  onRatingChange,
}: StarRatingProps) {
  return (
    <div className="flex items-center space-x-1">
      {Array.from({ length: maxStars }).map((_, index) => {
        const starValue = index + 1;
        const isFilled = starValue <= rating;
        return (
          <button
            key={index}
            type="button"
            disabled={!interactive}
            onClick={() =>
              interactive && onRatingChange && onRatingChange(starValue)
            }
            className={`transition-all ${
              interactive
                ? "hover:scale-125 focus:outline-none cursor-pointer"
                : "cursor-default"
            }`}
          >
            <Star
              size={size}
              className={`${
                isFilled
                  ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.5)]"
                  : "text-neutral-600 fill-neutral-800"
              } transition-colors duration-150`}
            />
          </button>
        );
      })}
    </div>
  );
}
