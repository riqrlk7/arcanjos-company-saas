import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { MetricCard } from "@/components/MetricCard";
import { DollarSign, Users, TrendingDown, TrendingUp, BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MonthFilter, filterByMonth } from "@/components/MonthFilter";
import { useState } from "react";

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

  const mBilling = billing ? filterByMonth(billing, month, year, "data") : [];
  const mClients = clients ? filterByMonth(clients, month, year) : [];

  const totalRevenue = mBilling.filter((b) => b.tipo === "entrada").reduce((a, b) => a + Number(b.valor), 0);
  const allActiveClients = clients?.filter((c) => c.status === "ativo") || [];
  const allCancelled = clients?.filter((c) => c.status === "cancelado") || [];
  const mrr = allActiveClients.reduce((a, b) => a + Number(b.mrr), 0);
  const churnRate = clients && clients.length > 0 ? ((allCancelled.length / clients.length) * 100) : 0;
  const avgLTV = allActiveClients.length > 0 ? mrr * 12 : 0;
  const cac = 2840;

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">Métricas Avançadas</h1>
            <p className="text-sm text-muted-foreground mt-1">Indicadores estratégicos de receita</p>
          </div>
          <MonthFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <MetricCard label="LTV" value={formatCurrency(avgLTV)} icon={DollarSign} glow />
          <MetricCard label="CAC" value={formatCurrency(cac)} icon={Users} />
          <MetricCard label="MRR" value={formatCurrency(mrr)} icon={TrendingUp} glow />
          <MetricCard label="Churn" value={`${churnRate.toFixed(1)}%`} icon={TrendingDown} />
          <MetricCard label="Receita Mês" value={formatCurrency(totalRevenue)} icon={BarChart3} glow />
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
            <div className="metric-value mb-2">{allActiveClients.length}</div>
            <p className="text-xs text-muted-foreground">{allCancelled.length} cancelados</p>
            <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-positive rounded-full" style={{ width: `${clients && clients.length > 0 ? (allActiveClients.length / clients.length) * 100 : 0}%` }} />
            </div>
          </div>
        </div>
      </motion.div>
    </AppLayout>
  );
}
