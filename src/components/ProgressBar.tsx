import { motion } from "framer-motion";

interface ProgressBarProps {
  value: number;
  max?: number;
  showLabel?: boolean;
  premium?: boolean;
}

export function ProgressBar({ value, max = 100, showLabel = true, premium }: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100);
  const exceeded = value > max;

  return (
    <div className="w-full">
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          className={`h-full rounded-full ${
            exceeded || premium ? "bg-accent" : pct >= 70 ? "bg-positive" : "bg-primary"
          }`}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-muted-foreground">
            {pct.toFixed(0)}%
          </span>
        </div>
      )}
    </div>
  );
}
