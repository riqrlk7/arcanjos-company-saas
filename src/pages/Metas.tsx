import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { ProgressBar } from "@/components/ProgressBar";
import { Target, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MonthFilter, filterByMonth } from "@/components/MonthFilter";
import { useState } from "react";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Metas() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const { data: goals } = useQuery({
    queryKey: ["goals"],
    queryFn: async () => { const { data } = await supabase.from("goals").select("*"); return data || []; },
  });

  const { data: billing } = useQuery({
    queryKey: ["billing-revenue"],
    queryFn: async () => { const { data } = await supabase.from("billing").select("*").eq("tipo", "entrada"); return data || []; },
  });

  const mBilling = billing ? filterByMonth(billing, month, year, "data") : [];
  const totalRevenue = mBilling.reduce((a, b) => a + Number(b.valor), 0);

  const goalTypes = [
    { tipo: "diaria", label: "Meta Diária" },
    { tipo: "semanal", label: "Meta Semanal" },
    { tipo: "mensal", label: "Meta Mensal" },
  ];

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">Metas</h1>
            <p className="text-sm text-muted-foreground mt-1">Acompanhe o progresso das suas metas</p>
          </div>
          <MonthFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {goalTypes.map((gt, i) => {
            const goal = goals?.find((g) => g.tipo === gt.tipo);
            const target = goal ? Number(goal.valor) : 0;
            const pct = target > 0 ? (totalRevenue / target) * 100 : 0;
            const exceeded = pct > 100;
            const onTrack = pct >= 70;

            return (
              <motion.div key={gt.tipo} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className={`bg-card border border-border rounded-xl p-6 shadow-card ${exceeded ? "glow-red" : ""}`}>
                <div className="flex items-center justify-between mb-4">
                  <span className="metric-label">{gt.label}</span>
                  {exceeded ? <CheckCircle className="h-4 w-4 text-positive" strokeWidth={1.5} />
                    : onTrack ? <TrendingUp className="h-4 w-4 text-positive" strokeWidth={1.5} />
                    : <AlertTriangle className="h-4 w-4 text-destructive" strokeWidth={1.5} />}
                </div>
                <div className={`metric-value mb-1 ${exceeded ? "text-primary" : ""}`}>{formatCurrency(totalRevenue)}</div>
                <p className="text-xs text-muted-foreground mb-4">de {formatCurrency(target)}</p>
                <ProgressBar value={totalRevenue} max={target || 1} />
                {!goal && <p className="text-xs text-muted-foreground mt-3 italic">Nenhuma meta definida — configure em Configurações</p>}
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </AppLayout>
  );
}
