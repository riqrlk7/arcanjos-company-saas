import { motion } from "framer-motion";
import { MetricCard } from "@/components/MetricCard";
import { AppLayout } from "@/components/AppLayout";
import { DollarSign, Users, Calendar, Target, TrendingUp, Receipt, Clock, Award } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ProgressBar } from "@/components/ProgressBar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-card text-sm">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-foreground font-medium">{p.name}: {formatCurrency(p.value)}</p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { data: billing } = useQuery({
    queryKey: ["billing"],
    queryFn: async () => {
      const { data } = await supabase.from("billing").select("*");
      return data || [];
    },
  });

  const { data: leads } = useQuery({
    queryKey: ["leads-count"],
    queryFn: async () => {
      const { data } = await supabase.from("leads").select("*");
      return data || [];
    },
  });

  const { data: deals } = useQuery({
    queryKey: ["deals"],
    queryFn: async () => {
      const { data } = await supabase.from("deals").select("*");
      return data || [];
    },
  });

  const { data: goals } = useQuery({
    queryKey: ["goals"],
    queryFn: async () => {
      const { data } = await supabase.from("goals").select("*");
      return data || [];
    },
  });

  const totalRevenue = billing?.filter((b) => b.tipo === "entrada").reduce((a, b) => a + Number(b.valor), 0) || 0;
  const totalExpenses = billing?.filter((b) => b.tipo === "saida").reduce((a, b) => a + Number(b.valor), 0) || 0;
  const netRevenue = totalRevenue - totalExpenses;
  const leadsCount = leads?.length || 0;
  const closedDeals = deals?.filter((d) => d.status === "fechado") || [];
  const meetingsCount = leads?.filter((l) => l.status === "reuniao").length || 0;
  const conversionRate = leadsCount > 0 ? ((closedDeals.length / leadsCount) * 100) : 0;
  const avgTicket = closedDeals.length > 0 ? closedDeals.reduce((a, b) => a + Number(b.valor), 0) / closedDeals.length : 0;
  const monthlyGoal = goals?.find((g) => g.tipo === "mensal");
  const goalPct = monthlyGoal ? (totalRevenue / Number(monthlyGoal.valor)) * 100 : 0;

  // Monthly revenue chart data
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = new Date(2026, i, 1);
    const monthBilling = billing?.filter((b) => {
      const d = new Date(b.data);
      return d.getMonth() === i && d.getFullYear() === 2026 && b.tipo === "entrada";
    }) || [];
    return {
      month: month.toLocaleString("pt-BR", { month: "short" }),
      revenue: monthBilling.reduce((a, b) => a + Number(b.valor), 0),
    };
  });

  // Funnel data
  const funnelStages = [
    { stage: "Leads", value: leadsCount },
    { stage: "Contato", value: leads?.filter((l) => l.status !== "novo").length || 0 },
    { stage: "Reunião", value: meetingsCount },
    { stage: "Proposta", value: deals?.filter((d) => d.status === "proposta" || d.status === "fechado").length || 0 },
    { stage: "Fechado", value: closedDeals.length },
  ];

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Visão geral do desempenho comercial</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Faturamento Total" value={formatCurrency(totalRevenue)} icon={DollarSign} glow />
          <MetricCard label="Receita Líquida" value={formatCurrency(netRevenue)} icon={Receipt} />
          <MetricCard label="Meta Mensal" value={`${goalPct.toFixed(1)}%`} icon={Target} glow={goalPct >= 100} />
          <MetricCard label="Leads Gerados" value={leadsCount.toString()} icon={Users} />
          <MetricCard label="Reuniões" value={meetingsCount.toString()} icon={Calendar} />
          <MetricCard label="Conversão" value={`${conversionRate.toFixed(1)}%`} icon={TrendingUp} />
          <MetricCard label="Ticket Médio" value={formatCurrency(avgTicket)} icon={Clock} />
          <MetricCard label="Deals Fechados" value={closedDeals.length.toString()} icon={Award} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="text-sm font-medium text-foreground mb-6">Evolução do Faturamento</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 3%, 14%)" />
                <XAxis dataKey="month" stroke="hsl(240, 4%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(240, 4%, 50%)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="revenue" name="Receita" stroke="hsl(0, 100%, 59%)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="text-sm font-medium text-foreground mb-6">Funil de Vendas</h3>
            <div className="space-y-3">
              {funnelStages.map((item, i) => {
                const maxVal = Math.max(funnelStages[0].value, 1);
                const width = (item.value / maxVal) * 100;
                return (
                  <div key={item.stage}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">{item.stage}</span>
                      <span className="text-xs font-medium text-foreground">{item.value}</span>
                    </div>
                    <div className="h-6 bg-secondary rounded-md overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${width}%` }}
                        transition={{ duration: 0.6, delay: i * 0.1 }}
                        className="h-full rounded-md bg-primary"
                        style={{ opacity: 1 - i * 0.15 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AppLayout>
  );
}
