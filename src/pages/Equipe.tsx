import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { teamMembers } from "@/lib/mockData";
import { ProgressBar } from "@/components/ProgressBar";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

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

export default function Equipe() {
  const chartData = teamMembers.map((m) => ({ name: m.name.split(" ")[0], vendas: m.sales }));

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Equipe</h1>
          <p className="text-sm text-muted-foreground mt-1">Performance e ranking do time</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="text-sm font-medium text-foreground mb-6">Vendas por Membro</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 6%, 12%)" />
              <XAxis dataKey="name" stroke="hsl(240, 5%, 55%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(240, 5%, 55%)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="vendas" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teamMembers.map((m, i) => {
            const pct = (m.sales / m.target) * 100;
            const exceeded = pct > 100;

            return (
              <motion.div
                key={m.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`bg-card border border-border rounded-xl p-5 shadow-card card-hover ${exceeded ? "gold-glow" : ""}`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                    i === 0 ? "bg-accent/20 text-accent" : "bg-secondary text-foreground"
                  }`}>
                    {m.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{m.name}</div>
                    <div className="text-xs text-muted-foreground">{m.role}</div>
                  </div>
                  {i === 0 && <span className="ml-auto text-xs font-medium text-accent">🏆 Top</span>}
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div>
                    <span className="metric-label">Vendas</span>
                    <div className="text-sm font-semibold text-foreground mt-0.5 tabular-nums">{formatCurrency(m.sales)}</div>
                  </div>
                  <div>
                    <span className="metric-label">Deals</span>
                    <div className="text-sm font-semibold text-foreground mt-0.5 tabular-nums">{m.deals}</div>
                  </div>
                  <div>
                    <span className="metric-label">Conv.</span>
                    <div className="text-sm font-semibold text-positive mt-0.5 tabular-nums">{m.conversion}%</div>
                  </div>
                </div>

                <ProgressBar value={m.sales} max={m.target} premium={exceeded} />
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </AppLayout>
  );
}
