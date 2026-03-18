import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { leads } from "@/lib/mockData";
import { MetricCard } from "@/components/MetricCard";
import { Phone, Calendar, TrendingUp } from "lucide-react";

const statusLabels: Record<string, string> = {
  novo: "Novo Lead",
  contato: "Contato Feito",
  reuniao: "Reunião Marcada",
};

const statusColors: Record<string, string> = {
  novo: "bg-primary/10 text-primary",
  contato: "bg-accent/10 text-accent",
  reuniao: "bg-positive/10 text-positive",
};

export default function Leads() {
  const byStatus = (s: string) => leads.filter((l) => l.status === s);

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Leads (SDR)</h1>
          <p className="text-sm text-muted-foreground mt-1">Pipeline de prospecção e qualificação</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard label="Leads / Dia" value="18.4" change={12.3} icon={Phone} />
          <MetricCard label="Taxa de Agendamento" value="33.9%" change={5.7} icon={Calendar} />
          <MetricCard label="Performance SDR" value="87.2%" change={3.1} icon={TrendingUp} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {["novo", "contato", "reuniao"].map((status) => (
            <div key={status} className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-sm font-medium text-foreground">{statusLabels[status]}</h3>
                <span className="text-xs text-muted-foreground tabular-nums">{byStatus(status).length}</span>
              </div>
              <div className="p-3 space-y-2">
                {byStatus(status).map((lead, i) => (
                  <motion.div
                    key={lead.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="p-3 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{lead.name}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[lead.status]}`}>
                        {statusLabels[lead.status]}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{lead.company}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground">{lead.source}</span>
                      <span className="text-xs text-muted-foreground">{lead.sdr}</span>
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
