import { motion } from "framer-motion";
import { MetricCard } from "@/components/MetricCard";
import { AppLayout } from "@/components/AppLayout";
import {
  DollarSign,
  Users,
  Calendar,
  Target,
  TrendingUp,
  Receipt,
  Clock,
  Award,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { revenueData, funnelData, topSellers } from "@/lib/mockData";
import { ProgressBar } from "@/components/ProgressBar";

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-card text-sm">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-foreground font-medium">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

export default function Dashboard() {
  return (
    <AppLayout>
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            Revenue Velocity
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Visão geral do desempenho comercial
          </p>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Faturamento Total" value="R$ 1.24M" change={12.5} icon={DollarSign} />
          <MetricCard label="Receita Líquida" value="R$ 986K" change={8.3} icon={Receipt} />
          <MetricCard label="Meta Mensal" value="82.4%" change={5.2} icon={Target} premium />
          <MetricCard label="Leads Gerados" value="1.240" change={18.7} icon={Users} />
          <MetricCard label="Reuniões Marcadas" value="420" change={-3.2} icon={Calendar} />
          <MetricCard label="Taxa de Conversão" value="24.82%" change={2.1} icon={TrendingUp} />
          <MetricCard label="Ticket Médio" value="R$ 4.850" change={6.8} icon={Clock} />
          <MetricCard label="LTV" value="R$ 58.200" change={14.2} icon={Award} premium />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-card"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-sm font-medium text-foreground">Evolução do Faturamento</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Receita vs Meta mensal</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 6%, 12%)" />
                <XAxis
                  dataKey="month"
                  stroke="hsl(240, 5%, 55%)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(240, 5%, 55%)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Receita"
                  stroke="hsl(217, 91%, 60%)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: "hsl(217, 91%, 60%)" }}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Meta"
                  stroke="hsl(240, 5%, 35%)"
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Funnel */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card border border-border rounded-xl p-6 shadow-card"
          >
            <h3 className="text-sm font-medium text-foreground mb-6">Funil de Vendas</h3>
            <div className="space-y-3">
              {funnelData.map((item, i) => {
                const maxVal = funnelData[0].value;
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
                        transition={{ duration: 0.6, delay: i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                        className="h-full rounded-md"
                        style={{ backgroundColor: item.fill }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Top Sellers */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card border border-border rounded-xl p-6 shadow-card"
        >
          <h3 className="text-sm font-medium text-foreground mb-4">Ranking de Vendedores</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left">
                  <th className="metric-label pb-3 pr-4">#</th>
                  <th className="metric-label pb-3 pr-4">Vendedor</th>
                  <th className="metric-label pb-3 pr-4">Receita</th>
                  <th className="metric-label pb-3 pr-4">Deals</th>
                  <th className="metric-label pb-3">Conversão</th>
                </tr>
              </thead>
              <tbody>
                {topSellers.map((s, i) => (
                  <tr
                    key={s.name}
                    className="border-t border-border/50 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <span
                        className={`text-sm font-semibold ${
                          i === 0 ? "text-accent" : "text-muted-foreground"
                        }`}
                      >
                        {i + 1}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="h-7 w-7 rounded-full bg-secondary flex items-center justify-center text-xs font-medium text-foreground">
                          {s.name.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <span className="text-sm text-foreground">{s.name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-sm font-medium text-foreground tabular-nums">
                      {formatCurrency(s.revenue)}
                    </td>
                    <td className="py-3 pr-4 text-sm text-muted-foreground tabular-nums">
                      {s.deals}
                    </td>
                    <td className="py-3">
                      <span className="text-sm font-medium text-positive tabular-nums">
                        {s.conversion}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}
