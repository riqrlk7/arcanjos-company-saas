import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { MetricCard } from "@/components/MetricCard";
import { DollarSign, Users, TrendingDown, TrendingUp, BarChart3 } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const mrrData = [
  { month: "Jan", mrr: 42000 },
  { month: "Fev", mrr: 48000 },
  { month: "Mar", mrr: 52000 },
  { month: "Abr", mrr: 55000 },
  { month: "Mai", mrr: 61000 },
  { month: "Jun", mrr: 68000 },
  { month: "Jul", mrr: 72000 },
  { month: "Ago", mrr: 78000 },
  { month: "Set", mrr: 82000 },
  { month: "Out", mrr: 88000 },
  { month: "Nov", mrr: 94000 },
  { month: "Dez", mrr: 102000 },
];

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-card text-sm">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-foreground font-medium">{formatCurrency(p.value)}</p>
      ))}
    </div>
  );
};

export default function Metricas() {
  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Métricas Avançadas</h1>
          <p className="text-sm text-muted-foreground mt-1">Indicadores estratégicos de receita</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <MetricCard label="LTV" value="R$ 58.2K" change={14.2} icon={DollarSign} premium />
          <MetricCard label="CAC" value="R$ 2.840" change={-8.3} icon={Users} />
          <MetricCard label="MRR" value="R$ 102K" change={8.5} icon={TrendingUp} premium />
          <MetricCard label="Churn" value="2.1%" change={-1.2} icon={TrendingDown} />
          <MetricCard label="ROI" value="342%" change={22.4} icon={BarChart3} premium />
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="text-sm font-medium text-foreground mb-6">Evolução MRR</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mrrData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 6%, 12%)" />
              <XAxis dataKey="month" stroke="hsl(240, 5%, 55%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(240, 5%, 55%)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="mrr" name="MRR" stroke="hsl(45, 93%, 47%)" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: "hsl(45, 93%, 47%)" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="text-sm font-medium text-foreground mb-4">Relação LTV / CAC</h3>
            <div className="metric-value text-accent mb-2">20.5x</div>
            <p className="text-xs text-muted-foreground">Benchmark ideal: &gt; 3x. Seu negócio está saudável.</p>
            <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-accent rounded-full" style={{ width: "92%" }} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="text-sm font-medium text-foreground mb-4">Payback Period</h3>
            <div className="metric-value mb-2">3.2 <span className="text-lg text-muted-foreground">meses</span></div>
            <p className="text-xs text-muted-foreground">Tempo médio para recuperar o CAC investido.</p>
            <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-positive rounded-full" style={{ width: "78%" }} />
            </div>
          </div>
        </div>
      </motion.div>
    </AppLayout>
  );
}
