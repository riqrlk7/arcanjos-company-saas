import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { playSound } from "@/utils/sounds";

interface MetricCardProps {
  label: string;
  value: string;
  change?: number;
  icon?: LucideIcon;
  glow?: boolean;
  className?: string;
  to?: string;
}

export function MetricCard({ label, value, change, icon: Icon, glow, className, to }: MetricCardProps) {
  const isPositive = change !== undefined && change >= 0;

  const content = (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -5, scale: 1.02 }}
      onMouseEnter={() => playSound('hover')}
      onClick={() => playSound('click')}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
      className={`relative overflow-hidden rounded-2xl glass-panel p-6 border-border/50 transition-all duration-500 hover:border-primary/30 hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] group ${className} ${glow ? "premium-glow ring-1 ring-primary/30" : ""} ${to ? "cursor-pointer" : ""}`}
    >
      {glow && (
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-[80px] group-hover:bg-primary/20 transition-colors pointer-events-none" />
      )}
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col">
          <span className="metric-label leading-none mb-1 uppercase tracking-[0.1em]">{label}</span>
          <div className={`text-2xl font-black tracking-tight ${glow ? "text-primary shadow-primary/20 drop-shadow-sm" : "text-foreground"}`}>
            {value}
          </div>
        </div>
        <div className={`p-2.5 rounded-xl transition-all duration-300 ${glow ? "bg-primary/20 text-primary border border-primary/30 rotate-12" : "bg-accent/50 text-muted-foreground border border-border opacity-60 group-hover:opacity-100 group-hover:rotate-6"}`}>
          {Icon && <Icon className="h-4 w-4" strokeWidth={2.5} />}
        </div>
      </div>
      
      {change !== undefined && (
        <div className="flex items-center gap-1.5 pt-4 border-t border-border">
          {isPositive ? (
            <TrendingUp className="h-3 w-3 text-positive" strokeWidth={1.5} />
          ) : (
            <TrendingDown className="h-3 w-3 text-destructive" strokeWidth={1.5} />
          )}
          <span className={`text-xs font-medium ${isPositive ? "text-positive" : "text-destructive"}`}>
            {isPositive ? "+" : ""}{change.toFixed(1)}%
          </span>
        </div>
      )}
    </motion.div>
  );

  if (to) {
    return <Link to={to} className="block no-underline">{content}</Link>;
  }

  return content;
}
