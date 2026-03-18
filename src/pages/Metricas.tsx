import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { MetricCard } from "@/components/MetricCard";
import { DollarSign, Users, TrendingDown, TrendingUp, BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Metricas() {
  const { data: billing } = useQuery({
    queryKey: ["billing-metrics"],
    queryFn: async () => { const { data } = await supabase.from("billing").select("*"); return data || []; },
  });

  const { data: clients } = useQuery({
    queryKey: ["clients-metrics"],
    queryFn: async () => { const { data } = await supabase.from("clients").select("*"); return data || []; },
  });

  const totalRevenue = billing?.filter((b) => b.tipo === "entrada").reduce((a, b) => a + Number(b.valor), 0) || 0;
  const activeClients = clients?.filter((c) => c.status === "ativo") || [];
  const cancelledClients = clients?.filter((c) => c.status === "cancelado") || [];
  const mrr = activeClients.reduce((a, b) => a + Number(b.mrr), 0);
  const churnRate = clients && clients.length > 0 ? ((cancelledClients.length / clients.length) * 100) : 0;
  const avgLTV = activeClients.length > 0 ? mrr * 12 : 0; // simplified LTV
  const cac = 2840; // placeholder - would need marketing spend data

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Métricas Avançadas</h1>
          <p className="text-sm text-muted-foreground mt-1">Indicadores estratégicos de receita</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <MetricCard label="LTV" value={formatCurrency(avgLTV)} icon={DollarSign} glow />
          <MetricCard label="CAC" value={formatCurrency(cac)} icon={Users} />
          <MetricCard label="MRR" value={formatCurrency(mrr)} icon={TrendingUp} glow />
          <MetricCard label="Churn" value={`${churnRate.toFixed(1)}%`} icon={TrendingDown} />
          <MetricCard label="ROI" value={avgLTV > 0 ? `${((avgLTV / cac) * 100).toFixed(0)}%` : "—"} icon={BarChart3} glow />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="text-sm font-medium text-foreground mb-4">Relação LTV / CAC</h3>
            <div className="metric-value text-primary mb-2">{avgLTV > 0 ? `${(avgLTV / cac).toFixed(1)}x` : "—"}</div>
            <p className="text-xs text-muted-foreground">Benchmark ideal: &gt; 3x</p>
            <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${Math.min((avgLTV / cac / 20) * 100, 100)}%` }} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="text-sm font-medium text-foreground mb-4">Clientes Ativos</h3>
            <div className="metric-value mb-2">{activeClients.length}</div>
            <p className="text-xs text-muted-foreground">{cancelledClients.length} cancelados</p>
            <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-positive rounded-full" style={{ width: `${clients && clients.length > 0 ? (activeClients.length / clients.length) * 100 : 0}%` }} />
            </div>
          </div>
        </div>
      </motion.div>
    </AppLayout>
  );
}
