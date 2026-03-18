import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { billingData, revenueData } from "@/lib/mockData";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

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

export default function Faturamento() {
  const totalBruto = billingData.reduce((a, b) => a + b.value, 0);
  const totalPago = billingData.filter((b) => b.status === "pago").reduce((a, b) => a + b.value, 0);

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Faturamento</h1>
          <p className="text-sm text-muted-foreground mt-1">Receita bruta, líquida e histórico de vendas</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-xl p-5 shadow-card">
            <span className="metric-label">Receita Bruta</span>
            <div className="metric-value mt-2">{formatCurrency(totalBruto)}</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-5 shadow-card">
            <span className="metric-label">Receita Líquida</span>
            <div className="metric-value mt-2 text-positive">{formatCurrency(totalPago)}</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-5 shadow-card">
            <span className="metric-label">Pendente</span>
            <div className="metric-value mt-2 text-accent">{formatCurrency(totalBruto - totalPago)}</div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="text-sm font-medium text-foreground mb-6">Evolução Mensal</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 6%, 12%)" />
              <XAxis dataKey="month" stroke="hsl(240, 5%, 55%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(240, 5%, 55%)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="revenue" name="Receita" stroke="hsl(217, 91%, 60%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-medium text-foreground">Vendas Realizadas</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-border">
                  <th className="metric-label p-4">Cliente</th>
                  <th className="metric-label p-4">Vendedor</th>
                  <th className="metric-label p-4">Valor</th>
                  <th className="metric-label p-4">Data</th>
                  <th className="metric-label p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {billingData.map((b) => (
                  <tr key={b.id} className="border-t border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="p-4 text-sm text-foreground">{b.client}</td>
                    <td className="p-4 text-sm text-muted-foreground">{b.seller}</td>
                    <td className="p-4 text-sm font-medium text-foreground tabular-nums">{formatCurrency(b.value)}</td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(b.date).toLocaleDateString("pt-BR")}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${
                        b.status === "pago" ? "bg-positive/10 text-positive" : "bg-accent/10 text-accent"
                      }`}>
                        {b.status === "pago" ? "Pago" : "Pendente"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </AppLayout>
  );
}
