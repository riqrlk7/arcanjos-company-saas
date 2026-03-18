import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { MetricCard } from "@/components/MetricCard";
import { DollarSign, Users, TrendingDown, TrendingUp, BarChart3, PieChart, Activity, Zap } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MonthFilter, filterByMonth } from "@/components/MonthFilter";
import { useState } from "react";
import { playSound } from "@/utils/sounds";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Metricas() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const { data: billing } = useQuery({
    queryKey: ["billing-metrics"],
    queryFn: async () => { const { data } = await supabase.from("billing").select("*"); return data || []; },
  });

  const { data: clients } = useQuery({
    queryKey: ["clients-metrics"],
    queryFn: async () => { const { data } = await supabase.from("clients").select("*"); return data || []; },
  });

  const { data: goals } = useQuery({
    queryKey: ["goals-metrics"],
    queryFn: async () => { const { data } = await supabase.from("goals").select("*"); return data || []; },
  });

  const mBilling = billing ? filterByMonth(billing, month, year, "data") : [];
  const totalRevenue = mBilling.filter((b) => b.tipo === "entrada").reduce((a, b) => a + Number(b.valor), 0);
  const allActiveClients = clients?.filter((c) => c.status === "ativo") || [];
  const allCancelled = clients?.filter((c) => c.status === "cancelado") || [];
  const mrr = allActiveClients.reduce((a, b) => a + Number(b.mrr), 0);
  const churnRate = clients && clients.length > 0 ? ((allCancelled.length / clients.length) * 100) : 0;
  const avgLTV = allActiveClients.length > 0 ? mrr * 12 : 0;
  
  const cacGoal = goals?.find(g => g.tipo === 'cac');
  const cac = cacGoal ? Number(cacGoal.valor) : 2840; // Fallback to old placeholder if not set

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
        <div className="flex items-center justify-between border-b border-border pb-8">
          <div>
            <h1 className="text-3xl font-black text-foreground uppercase tracking-[0.2em]">Inteligência de BI</h1>
            <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-[0.3em] opacity-80">ArcanjosCompany • Análise Multidimensional</p>
          </div>
          <MonthFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
        </div>

        <motion.div 
          initial="hidden" 
          animate="show" 
          variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          className="grid grid-cols-2 lg:grid-cols-5 gap-6"
        >
          <MetricCard label="Life Time Value" value={formatCurrency(avgLTV)} icon={DollarSign} glow />
          <MetricCard label="Custo de Aquisição" value={formatCurrency(cac)} icon={Users} />
          <MetricCard label="Receita Recorrente" value={formatCurrency(mrr)} icon={Activity} glow />
          <MetricCard label="Taxa de Churn" value={`${churnRate.toFixed(1)}%`} icon={TrendingDown} />
          <MetricCard label="Volume Bruto" value={formatCurrency(totalRevenue)} icon={Zap} glow />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }} 
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            onMouseEnter={() => playSound('hover')}
            className="glass-panel rounded-3xl p-8 relative overflow-hidden group border-primary/10"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors" />
            
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <PieChart className="h-5 w-5 text-primary" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em]">Relação Estratégica</h3>
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest">LTV / CAC Efficiency</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="text-5xl font-black tracking-tighter text-foreground group-hover:text-primary transition-colors duration-500">
                {avgLTV > 0 ? `${(avgLTV / cac).toFixed(1)}x` : "—"}
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 bg-accent/30 rounded-full overflow-hidden border border-border">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((avgLTV / cac / 10) * 100, 100)}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-primary/50 to-primary rounded-full shadow-[0_0_10px_rgba(220,38,38,0.3)]"
                  />
                </div>
                <span className="text-[10px] font-black text-primary uppercase tracking-widest">Benchmark 3x</span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed uppercase font-medium opacity-60">
                A eficiência de capital da ArcanjosCompany está mapeada para garantir escalabilidade sustentável e ROI de alta performance.
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            onMouseEnter={() => playSound('hover')}
            className="glass-panel rounded-3xl p-8 relative overflow-hidden group border-primary/10"
          >
             <div className="absolute bottom-0 left-0 w-32 h-32 bg-positive/5 rounded-full blur-3xl -ml-16 -mb-16 group-hover:bg-positive/10 transition-colors" />

            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 rounded-xl bg-positive/10 border border-positive/20">
                <TrendingUp className="h-5 w-5 text-positive" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em]">Retenção de Ativos</h3>
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest">Active Client Portfolio</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tighter text-foreground group-hover:text-positive transition-colors duration-500">
                  {allActiveClients.length}
                </span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Contratos Ativos</span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest">
                  <span className="text-muted-foreground">Saúde da Carteira</span>
                  <span className="text-positive">{clients && clients.length > 0 ? ((allActiveClients.length / clients.length) * 100).toFixed(1) : 0}%</span>
                </div>
                <div className="h-1.5 w-full bg-accent/30 rounded-full overflow-hidden border border-border">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${clients && clients.length > 0 ? (allActiveClients.length / clients.length) * 100 : 0}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-positive/50 to-positive rounded-full shadow-[0_0_10px_rgba(34,197,94,0.3)]"
                  />
                </div>
                <div className="flex justify-between items-center bg-accent/20 p-3 rounded-xl border border-border">
                  <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Churn de Ciclo</div>
                  <div className="flex items-center gap-1.5">
                    <TrendingDown className="h-3 w-3 text-destructive" />
                    <span className="text-[10px] font-black text-destructive uppercase tracking-widest">{allCancelled.length} Cancelados</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AppLayout>
  );
}
