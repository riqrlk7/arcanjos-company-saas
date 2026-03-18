import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { ProgressBar } from "@/components/ProgressBar";
import { Target, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";

const goals = [
  { label: "Meta Diária", current: 8200, target: 10000, period: "hoje" },
  { label: "Meta Semanal", current: 48000, target: 70000, period: "semana" },
  { label: "Meta Mensal", current: 164800, target: 200000, period: "mês" },
];

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Metas() {
  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Metas</h1>
          <p className="text-sm text-muted-foreground mt-1">Acompanhe o progresso das suas metas de receita</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {goals.map((g, i) => {
            const pct = (g.current / g.target) * 100;
            const onTrack = pct >= 70;
            const exceeded = pct > 100;
            const projection = (g.current / (new Date().getDate() / 30)) ;

            return (
              <motion.div
                key={g.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`bg-card border border-border rounded-xl p-6 shadow-card ${exceeded ? "gold-glow" : ""}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="metric-label">{g.label}</span>
                  {exceeded ? (
                    <CheckCircle className="h-4 w-4 text-accent" strokeWidth={1.5} />
                  ) : onTrack ? (
                    <TrendingUp className="h-4 w-4 text-positive" strokeWidth={1.5} />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-destructive" strokeWidth={1.5} />
                  )}
                </div>

                <div className={`metric-value mb-1 ${exceeded ? "text-accent" : ""}`}>
                  {formatCurrency(g.current)}
                </div>
                <p className="text-xs text-muted-foreground mb-4">
                  de {formatCurrency(g.target)}
                </p>

                <ProgressBar value={g.current} max={g.target} premium={exceeded} />

                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex justify-between">
                    <span className="text-xs text-muted-foreground">Projeção</span>
                    <span className="text-xs font-medium text-foreground">
                      {formatCurrency(projection)}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </AppLayout>
  );
}
