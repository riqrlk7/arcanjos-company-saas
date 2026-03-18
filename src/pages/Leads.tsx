import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { MetricCard } from "@/components/MetricCard";
import { Phone, Calendar, TrendingUp, Plus, X } from "lucide-react";
import { useState } from "react";

const statusLabels: Record<string, string> = { novo: "Novo Lead", contatado: "Contato Feito", qualificado: "Qualificado", reuniao: "Reunião Marcada" };
const statusColors: Record<string, string> = { novo: "bg-primary/10 text-primary", contatado: "bg-muted text-muted-foreground", qualificado: "bg-positive/10 text-positive", reuniao: "bg-positive/10 text-positive" };

export default function Leads() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ nome: "", telefone: "", email: "" });

  const { data: leads } = useQuery({
    queryKey: ["leads"],
    queryFn: async () => { const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false }); return data || []; },
  });

  const addLead = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("leads").insert({ nome: form.nome, telefone: form.telefone, email: form.email, responsavel_id: user?.id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["leads"] }); setShowAdd(false); setForm({ nome: "", telefone: "", email: "" }); },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("leads").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leads"] }),
  });

  const byStatus = (s: string) => leads?.filter((l) => l.status === s) || [];
  const leadsPerDay = leads ? (leads.length / Math.max(1, new Set(leads.map((l) => new Date(l.created_at).toDateString())).size)).toFixed(1) : "0";
  const meetingRate = leads && leads.length > 0 ? ((byStatus("reuniao").length / leads.length) * 100).toFixed(1) : "0";

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">Leads (SDR)</h1>
            <p className="text-sm text-muted-foreground mt-1">Pipeline de prospecção</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90 transition-opacity">
            <Plus className="h-4 w-4" strokeWidth={1.5} /> Novo Lead
          </button>
        </div>

        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card border border-border rounded-xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-foreground">Adicionar Lead</h3>
              <button onClick={() => setShowAdd(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              <input placeholder="Telefone" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <button onClick={() => addLead.mutate()} disabled={!form.nome} className="mt-3 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90 disabled:opacity-50">Salvar</button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard label="Leads / Dia" value={leadsPerDay} icon={Phone} />
          <MetricCard label="Taxa de Agendamento" value={`${meetingRate}%`} icon={Calendar} />
          <MetricCard label="Total de Leads" value={(leads?.length || 0).toString()} icon={TrendingUp} glow />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {(["novo", "contatado", "qualificado", "reuniao"] as const).map((status) => (
            <div key={status} className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-sm font-medium text-foreground">{statusLabels[status]}</h3>
                <span className="text-xs text-muted-foreground tabular-nums">{byStatus(status).length}</span>
              </div>
              <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
                {byStatus(status).map((lead) => (
                  <div key={lead.id} className="p-3 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors">
                    <div className="text-sm font-medium text-foreground mb-1">{lead.nome}</div>
                    <p className="text-xs text-muted-foreground">{lead.email || lead.telefone || "—"}</p>
                    <div className="mt-2 flex gap-1 flex-wrap">
                      {Object.keys(statusLabels).filter((s) => s !== status).map((s) => (
                        <button key={s} onClick={() => updateStatus.mutate({ id: lead.id, status: s })}
                          className="px-2 py-0.5 rounded text-[10px] bg-muted text-muted-foreground hover:text-foreground transition-colors">
                          → {statusLabels[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {byStatus(status).length === 0 && <p className="text-xs text-muted-foreground text-center py-4">Vazio</p>}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </AppLayout>
  );
}
