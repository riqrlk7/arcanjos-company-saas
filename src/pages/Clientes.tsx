import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Search, Plus, X } from "lucide-react";
import { useState } from "react";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Clientes() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ nome: "", contato: "", produto: "", mrr: "" });
  const qc = useQueryClient();

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => { const { data } = await supabase.from("clients").select("*").order("created_at", { ascending: false }); return data || []; },
  });

  const addClient = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("clients").insert({ nome: form.nome, contato: form.contato, produto: form.produto, mrr: parseFloat(form.mrr) || 0 });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["clients"] }); setShowAdd(false); setForm({ nome: "", contato: "", produto: "", mrr: "" }); },
  });

  const filtered = clients?.filter((c) => {
    const matchSearch = c.nome.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "todos" || c.status === statusFilter;
    return matchSearch && matchStatus;
  }) || [];

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-8">
          <div>
            <h1 className="text-3xl font-black text-foreground uppercase tracking-[0.2em]">Carteira de Ativos</h1>
            <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-[0.3em] opacity-80">ArcanjosCompany • Gestão de Contratos de Elite</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-[0.2em] rounded-xl hover:opacity-90 transition-all shadow-[0_0_20px_rgba(220,38,38,0.2)] active:scale-95">
            <Plus className="h-4 w-4" strokeWidth={2.5} /> Novo Ativo
          </button>
        </div>

        {showAdd && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-2xl p-6 border-primary/20 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em]">Incorporar Novo Ativo na Carteira</h3>
              <button onClick={() => setShowAdd(false)} className="p-1 hover:bg-white/5 rounded-lg transition-colors"><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input placeholder="RAZÃO SOCIAL" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[11px] font-bold text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary uppercase tracking-widest" />
              <input placeholder="CONTATO PRINCIPAL" value={form.contato} onChange={(e) => setForm({ ...form, contato: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[11px] font-bold text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary uppercase tracking-widest" />
              <input placeholder="PRODUTO / SERVIÇO" value={form.produto} onChange={(e) => setForm({ ...form, produto: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[11px] font-bold text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary uppercase tracking-widest" />
              <input placeholder="MRR (VALOR MENSAL)" type="number" value={form.mrr} onChange={(e) => setForm({ ...form, mrr: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[11px] font-bold text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary uppercase tracking-widest" />
            </div>
            <button onClick={() => addClient.mutate()} disabled={!form.nome} className="mt-6 px-8 py-3 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-[0.2em] rounded-xl hover:opacity-90 disabled:opacity-50 transition-all">Integralizar Ativo</button>
          </motion.div>
        )}

        <div className="flex items-center gap-4 bg-white/[0.02] p-2 rounded-2xl border border-white/5">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" strokeWidth={2.5} />
            <input type="text" placeholder="FILTRAR CARTEIRA..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 py-2.5 text-[10px] font-bold text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-1 focus:ring-primary uppercase tracking-[0.2em]" />
          </div>
          <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
            {["todos", "ativo", "cancelado"].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${statusFilter === s ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(220,38,38,0.3)]" : "text-muted-foreground hover:text-foreground hover:bg-white/5"}`}>{s}</button>
            ))}
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-panel rounded-2xl border-white/5 overflow-hidden shadow-2xl"
        >
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-white/5 bg-white/[0.02]">
                  <th className="metric-label p-5">Identificação do Ativo</th>
                  <th className="metric-label p-5">Interlocutor</th>
                  <th className="metric-label p-5">Solução Contratada</th>
                  <th className="metric-label p-5 text-right">Faturamento MRR</th>
                  <th className="metric-label p-5 text-center">Status Contratual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.02]">
                {filtered.map((c, i) => (
                  <motion.tr 
                    key={c.id} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    className="hover:bg-white/[0.03] transition-colors group/row"
                  >
                    <td className="p-5">
                      <div className="text-[11px] font-black text-foreground uppercase tracking-tight group-hover/row:text-primary transition-colors">{c.nome}</div>
                    </td>
                    <td className="p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">{c.contato || "NÃO ATRIBUÍDO"}</td>
                    <td className="p-5">
                      <span className="text-[9px] font-black bg-white/5 px-2 py-1 rounded-lg border border-white/10 uppercase tracking-widest text-foreground/70">{c.produto || "GENÉRICO"}</span>
                    </td>
                    <td className="p-5 text-[11px] font-black text-foreground tabular-nums text-right">{formatCurrency(Number(c.mrr))}</td>
                    <td className="p-5">
                      <div className="flex justify-center">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.15em] border ${c.status === "ativo" ? "bg-positive/10 text-positive border-positive/30" : "bg-destructive/10 text-destructive border-destructive/30"}`}>
                          {c.status}
                        </span>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-20 text-center">
                      <div className="flex flex-col items-center justify-center opacity-20">
                        <div className="w-12 h-12 rounded-2xl border-2 border-dashed border-white/40 mb-4" />
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Nenhum Ativo Identificado</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}
