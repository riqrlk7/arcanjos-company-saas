import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  change?: number;
  icon?: LucideIcon;
  premium?: boolean;
}

export function MetricCard({ label, value, change, icon: Icon, premium }: MetricCardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className={`card-hover rounded-xl border border-border bg-card p-5 shadow-card ${premium ? "gold-glow" : ""}`}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="metric-label">{label}</span>
        {Icon && (
          <Icon
            className={`h-4 w-4 ${premium ? "text-accent" : "text-muted-foreground"}`}
            strokeWidth={1.5}
          />
        )}
      </div>
      <div className={`metric-value ${premium ? "text-accent" : "text-foreground"}`}>
        {value}
      </div>
      {change !== undefined && (
        <div className="flex items-center gap-1 mt-2">
          {isPositive ? (
            <TrendingUp className="h-3 w-3 text-positive" strokeWidth={1.5} />
          ) : (
            <TrendingDown className="h-3 w-3 text-destructive" strokeWidth={1.5} />
          )}
          <span
            className={`text-xs font-medium ${isPositive ? "text-positive" : "text-destructive"}`}
          >
            {isPositive ? "+" : ""}
            {change.toFixed(1)}%
          </span>
          <span className="text-xs text-muted-foreground">vs mês anterior</span>
        </div>
      )}
    </motion.div>
  );
}
