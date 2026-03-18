import { motion } from "framer-motion";
import { MetricCard } from "@/components/MetricCard";
import { AppLayout } from "@/components/AppLayout";
import { DollarSign, Users, Calendar, Target, TrendingUp, Receipt, Clock, Award } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ProgressBar } from "@/components/ProgressBar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MonthFilter, filterByMonth } from "@/components/MonthFilter";
import { useState } from "react";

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
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const { data: billing } = useQuery({
    queryKey: ["billing"],
    queryFn: async () => { const { data } = await supabase.from("billing").select("*"); return data || []; },
  });

  const { data: leads } = useQuery({
    queryKey: ["leads-count"],
    queryFn: async () => { const { data } = await supabase.from("leads").select("*"); return data || []; },
  });

  const { data: deals } = useQuery({
    queryKey: ["deals"],
    queryFn: async () => { const { data } = await supabase.from("deals").select("*"); return data || []; },
  });

  const { data: goals } = useQuery({
    queryKey: ["goals"],
    queryFn: async () => { const { data } = await supabase.from("goals").select("*"); return data || []; },
  });

  const mBilling = billing ? filterByMonth(billing, month, year, "data") : [];
  const mLeads = leads ? filterByMonth(leads, month, year) : [];
  const mDeals = deals ? filterByMonth(deals, month, year) : [];

  const totalRevenue = mBilling.filter((b) => b.tipo === "entrada").reduce((a, b) => a + Number(b.valor), 0);
  const totalExpenses = mBilling.filter((b) => b.tipo === "saida").reduce((a, b) => a + Number(b.valor), 0);
  const netRevenue = totalRevenue - totalExpenses;
  const leadsCount = mLeads.length;
  const closedDeals = mDeals.filter((d) => d.status === "fechado");
  const meetingsCount = mLeads.filter((l) => l.status === "reuniao").length;
  const conversionRate = leadsCount > 0 ? ((closedDeals.length / leadsCount) * 100) : 0;
  const avgTicket = closedDeals.length > 0 ? closedDeals.reduce((a, b) => a + Number(b.valor), 0) / closedDeals.length : 0;
  const monthlyGoal = goals?.find((g) => g.tipo === "mensal");
  const goalPct = monthlyGoal ? (totalRevenue / Number(monthlyGoal.valor)) * 100 : 0;

  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const m = new Date(year, i, 1);
    const mb = billing?.filter((b) => { const d = new Date(b.data); return d.getMonth() === i && d.getFullYear() === year && b.tipo === "entrada"; }) || [];
    return { month: m.toLocaleString("pt-BR", { month: "short" }), revenue: mb.reduce((a, b) => a + Number(b.valor), 0) };
  });

  const funnelStages = [
    { stage: "Leads", value: leadsCount },
    { stage: "Contato", value: mLeads.filter((l) => l.status !== "novo").length },
    { stage: "Reunião", value: meetingsCount },
    { stage: "Proposta", value: mDeals.filter((d) => d.status === "proposta" || d.status === "fechado").length },
    { stage: "Fechado", value: closedDeals.length },
  ];

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">Visão geral do desempenho comercial</p>
          </div>
          <MonthFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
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
            <h3 className="text-sm font-medium text-foreground mb-6">Evolução do Faturamento ({year})</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="revenue" name="Receita" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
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
                      <motion.div initial={{ width: 0 }} animate={{ width: `${width}%` }} transition={{ duration: 0.6, delay: i * 0.1 }}
                        className="h-full rounded-md bg-primary" style={{ opacity: 1 - i * 0.15 }} />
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
