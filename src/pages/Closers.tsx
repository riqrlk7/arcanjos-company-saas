import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { MetricCard } from "@/components/MetricCard";
import { Handshake, DollarSign, TrendingUp, Plus, X } from "lucide-react";
import { useState } from "react";

const stages = [
  { key: "lead", label: "Lead" },
  { key: "reuniao", label: "Reunião" },
  { key: "proposta", label: "Proposta" },
  { key: "fechado", label: "Fechado" },
];

const stageColors: Record<string, string> = { lead: "border-l-primary", reuniao: "border-l-muted-foreground", proposta: "border-l-[hsl(280,65%,60%)]", fechado: "border-l-positive" };

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Closers() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ nome: "", valor: "" });

  const { data: deals } = useQuery({
    queryKey: ["deals"],
    queryFn: async () => { const { data } = await supabase.from("deals").select("*").order("created_at", { ascending: false }); return data || []; },
  });

  const addDeal = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("deals").insert({ nome: form.nome, valor: parseFloat(form.valor) || 0, closer_id: user?.id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["deals"] }); setShowAdd(false); setForm({ nome: "", valor: "" }); },
  });

  const updateStage = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("deals").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["deals"] }); qc.invalidateQueries({ queryKey: ["billing"] }); qc.invalidateQueries({ queryKey: ["clients"] }); },
  });

  const byStage = (s: string) => deals?.filter((d) => d.status === s) || [];
  const closedDeals = byStage("fechado");
  const totalClosed = closedDeals.reduce((a, b) => a + Number(b.valor), 0);
  const totalDeals = deals?.length || 0;
  const conversionRate = totalDeals > 0 ? ((closedDeals.length / totalDeals) * 100) : 0;
  const avgTicket = closedDeals.length > 0 ? totalClosed / closedDeals.length : 0;

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">Vendas (Closers)</h1>
            <p className="text-sm text-muted-foreground mt-1">Pipeline de negociações</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90 transition-opacity">
            <Plus className="h-4 w-4" strokeWidth={1.5} /> Novo Deal
          </button>
        </div>

        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card border border-border rounded-xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-foreground">Novo Negócio</h3>
              <button onClick={() => setShowAdd(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Nome do deal" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              <input placeholder="Valor (R$)" type="number" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <button onClick={() => addDeal.mutate()} disabled={!form.nome} className="mt-3 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90 disabled:opacity-50">Salvar</button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard label="Conversão" value={`${conversionRate.toFixed(1)}%`} icon={TrendingUp} />
          <MetricCard label="Receita Gerada" value={formatCurrency(totalClosed)} icon={DollarSign} glow />
          <MetricCard label="Ticket Médio" value={formatCurrency(avgTicket)} icon={Handshake} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stages.map((stage) => (
            <div key={stage.key} className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-sm font-medium text-foreground">{stage.label}</h3>
                <span className="text-xs text-muted-foreground tabular-nums">{formatCurrency(byStage(stage.key).reduce((a, b) => a + Number(b.valor), 0))}</span>
              </div>
              <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
                {byStage(stage.key).map((deal) => (
                  <div key={deal.id} className={`p-3 bg-secondary/50 rounded-lg border-l-2 ${stageColors[deal.status]} hover:bg-secondary transition-colors`}>
                    <div className="text-sm font-medium text-foreground mb-1">{deal.nome}</div>
                    <div className="text-sm font-semibold text-foreground tabular-nums">{formatCurrency(Number(deal.valor))}</div>
                    <div className="mt-2 flex gap-1 flex-wrap">
                      {stages.filter((s) => s.key !== stage.key).map((s) => (
                        <button key={s.key} onClick={() => updateStage.mutate({ id: deal.id, status: s.key })}
                          className="px-2 py-0.5 rounded text-[10px] bg-muted text-muted-foreground hover:text-foreground transition-colors">
                          → {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {byStage(stage.key).length === 0 && <p className="text-xs text-muted-foreground text-center py-4">Vazio</p>}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </AppLayout>
  );
}
