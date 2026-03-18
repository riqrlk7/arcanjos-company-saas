import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { closerDeals } from "@/lib/mockData";
import { MetricCard } from "@/components/MetricCard";
import { Handshake, DollarSign, TrendingUp } from "lucide-react";

const stages = [
  { key: "lead", label: "Lead" },
  { key: "reuniao", label: "Reunião" },
  { key: "proposta", label: "Proposta" },
  { key: "fechado", label: "Fechado" },
];

const stageColors: Record<string, string> = {
  lead: "border-l-primary",
  reuniao: "border-l-accent",
  proposta: "border-l-[hsl(280,65%,60%)]",
  fechado: "border-l-positive",
};

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Closers() {
  const byStage = (s: string) => closerDeals.filter((d) => d.stage === s);
  const totalClosed = closerDeals.filter((d) => d.stage === "fechado").reduce((a, b) => a + b.value, 0);

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Vendas (Closers)</h1>
          <p className="text-sm text-muted-foreground mt-1">Pipeline visual de negociações</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard label="Conversão Geral" value="28.4%" change={4.2} icon={TrendingUp} />
          <MetricCard label="Receita Gerada" value={formatCurrency(totalClosed)} change={15.8} icon={DollarSign} premium />
          <MetricCard label="Ticket Médio" value="R$ 4.850" change={6.3} icon={Handshake} />
        </div>

        {/* Kanban */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stages.map((stage) => (
            <div key={stage.key} className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-sm font-medium text-foreground">{stage.label}</h3>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatCurrency(byStage(stage.key).reduce((a, b) => a + b.value, 0))}
                </span>
              </div>
              <div className="p-3 space-y-2">
                {byStage(stage.key).map((deal, i) => (
                  <motion.div
                    key={deal.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`p-3 bg-secondary/50 rounded-lg border-l-2 ${stageColors[deal.stage]} hover:bg-secondary transition-colors cursor-pointer`}
                  >
                    <div className="text-sm font-medium text-foreground mb-1">{deal.name}</div>
                    <div className="text-sm font-semibold text-foreground tabular-nums">
                      {formatCurrency(deal.value)}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground">{deal.closer}</span>
                      <span className="text-xs text-muted-foreground">{deal.probability}%</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </AppLayout>
  );
}
