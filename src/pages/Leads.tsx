import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { MetricCard } from "@/components/MetricCard";
import { Phone, Calendar, TrendingUp, Plus, X, GripVertical } from "lucide-react";
import { useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { toast } from "sonner";
import { playSound } from "@/utils/sounds";

const statusLabels: Record<string, string> = {
  novo: "Novo Lead",
  contatado: "Contato Feito",
  qualificado: "Qualificado",
  reuniao: "Reunião Marcada"
};
const statusColors: Record<string, string> = { novo: "bg-primary/10 text-primary", contatado: "bg-muted text-muted-foreground", qualificado: "bg-positive/10 text-positive", reuniao: "bg-positive/10 text-positive" };

const statuses = ["novo", "contatado", "qualificado", "reuniao"] as const;

export default function Leads() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ nome: "", telefone: "", email: "" });

  const { data: leads } = useQuery({
    queryKey: ["leads"],
    queryFn: async () => {
      const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
      return data || [];
    },
  });

  const addLead = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("leads").insert({
        nome: form.nome,
        telefone: form.telefone,
        email: form.email,
        responsavel_id: user?.id
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      setShowAdd(false);
      setForm({ nome: "", telefone: "", email: "" });
      toast.success("Lead integralizado com sucesso!");
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("leads").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leads"] }),
    onError: () => toast.error("Falha ao atualizar status"),
  });

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    playSound('click');
    updateStatus.mutate({ id: draggableId, status: destination.droppableId });
  };

  const byStatus = (s: string) => leads?.filter((l) => l.status === s) || [];
  const leadsPerDay = leads ? (leads.length / Math.max(1, new Set(leads.map((l) => new Date(l.created_at).toDateString())).size)).toFixed(1) : "0";
  const meetingRate = leads && leads.length > 0 ? ((byStatus("reuniao").length / leads.length) * 100).toFixed(1) : "0";

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-8">
          <div>
            <h1 className="text-3xl font-black text-foreground uppercase tracking-[0.2em]">Prospecção Avançada</h1>
            <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-[0.3em] opacity-80">ArcanjosCompany • Pipeline de Elite</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-[0.2em] rounded-xl hover:opacity-90 transition-all shadow-[0_0_20px_rgba(220,38,38,0.2)] active:scale-95">
            <Plus className="h-4 w-4" strokeWidth={2.5} /> Novo Lead
          </button>
        </div>

        {showAdd && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-2xl p-6 border-primary/20 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em]">Adicionar Nova Oportunidade</h3>
              <button onClick={() => setShowAdd(false)} className="p-1 hover:bg-accent rounded-lg transition-colors"><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input placeholder="NOME DO CONTATO" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="bg-secondary border border-border rounded-xl px-4 py-3 text-[11px] font-bold text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary uppercase tracking-widest" />
              <input placeholder="TELEFONE" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} className="bg-secondary border border-border rounded-xl px-4 py-3 text-[11px] font-bold text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary uppercase tracking-widest" />
              <input placeholder="EMAIL CORPORATIVO" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-secondary border border-border rounded-xl px-4 py-3 text-[11px] font-bold text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary uppercase tracking-widest" />
            </div>
            <button onClick={() => addLead.mutate()} disabled={!form.nome} className="mt-6 px-8 py-3 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-[0.2em] rounded-xl hover:opacity-90 disabled:opacity-50 transition-all active:scale-95">Integralizar Lead</button>
          </motion.div>
        )}

        <motion.div
          variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          initial="hidden" animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <MetricCard label="Ritmo de Captação" value={leadsPerDay} icon={Phone} />
          <MetricCard label="Eficiência SDR" value={`${meetingRate}%`} icon={Calendar} />
          <MetricCard label="Ativos em Prospecção" value={(leads?.length || 0).toString()} icon={TrendingUp} glow className="premium-glow" />
        </motion.div>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {statuses.map((status, colIndex) => (
              <motion.div
                key={status}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + colIndex * 0.1 }}
                className="glass-panel rounded-2xl border-border/50 overflow-hidden flex flex-col shadow-xl dark:shadow-black/50"
              >
                <div className="p-5 border-b border-border flex items-center justify-between bg-accent/30">
                  <h3 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em]">{statusLabels[status]}</h3>
                  <span className="text-[10px] font-black text-primary bg-primary/10 px-2 py-0.5 rounded-lg border border-primary/20">{byStatus(status).length}</span>
                </div>

                <Droppable droppableId={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`p-4 space-y-3 min-h-[500px] max-h-[500px] overflow-y-auto no-scrollbar flex-1 transition-colors duration-200 ${snapshot.isDraggingOver ? 'bg-primary/5' : ''}`}
                    >
                      {byStatus(status).map((lead, i) => (
                        <Draggable key={lead.id} draggableId={lead.id} index={i}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                cursor: snapshot.isDragging ? 'grabbing' : 'grab'
                              }}
                              className="outline-none"
                            >
                              <motion.div
                                initial={snapshot.isDragging ? false : { opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.2 }}
                                className={`
                                  p-4 border rounded-xl group/card relative overflow-hidden
                                  ${snapshot.isDragging
                                    ? 'bg-primary/20 border-primary shadow-2xl z-50 ring-2 ring-primary/20'
                                    : 'bg-accent/20 border-border/50 hover:border-primary/30 hover:bg-accent/40 transition-all'}
                                `}
                              >
                                <div className="absolute top-2 right-2 opacity-0 group-hover/card:opacity-40 transition-opacity">
                                  <GripVertical className="h-3 w-3 text-muted-foreground" />
                                </div>
                                <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full -mr-8 -mt-8 blur-2xl opacity-0 group-hover/card:opacity-100 transition-opacity" />
                                <div className="text-[11px] font-black text-foreground mb-1 uppercase tracking-tight">{lead.nome}</div>
                                <p className="text-[10px] text-muted-foreground font-medium truncate uppercase tracking-tighter">
                                  {lead.email || lead.telefone || "Aguardando Dados"}
                                </p>
                              </motion.div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {byStatus(status).length === 0 && !snapshot.isDraggingOver && (
                        <div className="py-12 flex flex-col items-center justify-center opacity-20">
                          <div className="w-8 h-8 rounded-full border border-dashed border-border mb-2" />
                          <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Pipeline Limpo</p>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </motion.div>
            ))}
          </div>
        </DragDropContext>
      </motion.div>
    </AppLayout>
  );
}
