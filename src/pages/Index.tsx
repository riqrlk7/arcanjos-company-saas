import { motion } from "framer-motion";
import { MetricCard } from "@/components/MetricCard";
import { AppLayout } from "@/components/AppLayout";
import { DollarSign, Users, Calendar, Target, TrendingUp, Receipt, Clock, Award, Phone } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ProgressBar } from "@/components/ProgressBar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MonthFilter, filterByMonth } from "@/components/MonthFilter";
import { useState } from "react";
import { playSound } from "@/utils/sounds";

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
        <div className="flex items-center justify-between border-b border-white/5 pb-8">
          <div>
            <h1 className="text-3xl font-black text-foreground uppercase tracking-[0.2em]">Sala da Presidência</h1>
            <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-[0.3em] opacity-80">ArcanjosCompany • Visão de Alto Nível</p>
          </div>
          <MonthFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
        </div>

        <motion.div 
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <MetricCard label="Receita Bruta" value={formatCurrency(totalRevenue)} icon={DollarSign} glow className="premium-glow" to="/faturamento" />
          <MetricCard label="Controladoria" value={formatCurrency(netRevenue)} icon={Receipt} to="/faturamento" />
          <MetricCard label="Performance de Metas" value={`${goalPct.toFixed(1)}%`} icon={Target} glow={goalPct >= 100} to="/metas" />
          <MetricCard label="Pipeline de Prospecção" value={leadsCount.toString()} icon={Users} to="/leads" />
          <MetricCard label="Agendamentos" value={meetingsCount.toString()} icon={Calendar} to="/leads" />
          <MetricCard label="Taxa de Conversão" value={`${conversionRate.toFixed(1)}%`} icon={TrendingUp} to="/metricas" />
          <MetricCard label="Ticket Médio" value={formatCurrency(avgTicket)} icon={Clock} to="/metricas" />
          <MetricCard label="Contratos Fechados" value={closedDeals.length.toString()} icon={Award} to="/clientes" />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 12 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 glass-panel rounded-2xl p-6 relative overflow-hidden group"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em]">Evolução Patrimonial</h3>
                <p className="text-[9px] text-muted-foreground mt-1 uppercase tracking-widest leading-none">Desempenho Corporativo • Ciclo {year}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-primary/10 border border-primary/20">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">Live Data</span>
                </div>
              </div>
            </div>

            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    className="uppercase font-medium"
                    dy={10}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}K`}
                    dx={-10}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 12 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.3 }}
            className="glass-panel rounded-2xl p-6 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/10 transition-colors duration-700" />
            
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em]">Fluxo de Conversão</h3>
                <p className="text-[9px] text-muted-foreground mt-1 uppercase tracking-widest leading-none">Funil Estratégico de Vendas</p>
              </div>
              <TrendingUp className="h-4 w-4 text-primary" strokeWidth={2} />
            </div>

            <div className="space-y-4 relative">
              {funnelStages.map((item, i) => {
                const maxVal = Math.max(funnelStages[0].value, 1);
                const width = (item.value / maxVal) * 100;
                const icons = [Users, Phone, Calendar, Target, Award];
                const Icon = icons[i];
                
                return (
                  <motion.div 
                    key={item.stage} 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    onMouseEnter={() => playSound('hover')}
                    className="group/item cursor-default"
                  >
                    <div className="flex items-center justify-between mb-1.5 px-1">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded bg-accent/50 border border-border group-hover/item:border-primary/30 transition-colors">
                          <Icon className="h-3 w-3 text-muted-foreground group-hover/item:text-primary transition-colors" strokeWidth={2} />
                        </div>
                        <span className="text-[11px] font-bold text-muted-foreground group-hover/item:text-foreground transition-colors uppercase tracking-tight">
                          {item.stage}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-foreground bg-accent/50 px-2 py-0.5 rounded border border-border whitespace-nowrap">
                        {item.value} {item.value === 1 ? 'Unidade' : 'Unidades'}
                      </span>
                    </div>
                    <div className="relative h-4 bg-accent/30 rounded-full overflow-hidden border border-border">
                      <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: `${Math.max(width, 2)}%` }} 
                        transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-primary/40 to-primary relative"
                      >
                        <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.1)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0.1)_75%,transparent_75%,transparent)] bg-[length:20px_20px] opacity-20" />
                      </motion.div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-8 pt-6 border-t border-border">
              <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase font-bold tracking-widest px-1">
                <span>Eficiência Total</span>
                <span className="text-primary">{conversionRate.toFixed(1)}%</span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AppLayout>
  );
}
