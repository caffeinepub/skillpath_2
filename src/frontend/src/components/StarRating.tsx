import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  max?: number;
  interactive?: boolean;
  onChange?: (val: number) => void;
  size?: number;
}

const STAR_KEYS = ["s1", "s2", "s3", "s4", "s5"];

export default function StarRating({
  value,
  max = 5,
  interactive = false,
  onChange,
  size = 16,
}: StarRatingProps) {
  return (
    <div className="flex items-center gap-0.5">
      {STAR_KEYS.slice(0, max).map((key, i) => (
        <Star
          key={key}
          width={size}
          height={size}
          className={`${
            i < Math.round(value)
              ? "fill-star text-star"
              : "fill-muted text-muted-foreground"
          } ${interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""}`}
          onClick={() => interactive && onChange?.(i + 1)}
        />
      ))}
    </div>
  );
}
