import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { MonthFilter, filterByMonth } from "@/components/MonthFilter";
import { useState } from "react";
import { playSound } from "@/utils/sounds";
import { Users, TrendingUp, DollarSign, Award, Target, UserPlus, Shield, UserX, UserCheck, Wallet, Receipt } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Equipe() {
  const { role } = useAuth();
  const qc = useQueryClient();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const { data: profiles } = useQuery({
    queryKey: ["profiles"],
    queryFn: async () => { const { data } = await supabase.from("profiles").select("*"); return data || []; },
  });

  const { data: roles } = useQuery({
    queryKey: ["user-roles"],
    queryFn: async () => { const { data } = await supabase.from("user_roles").select("*"); return data || []; },
  });

  const { data: deals } = useQuery({
    queryKey: ["deals-team"],
    queryFn: async () => { const { data } = await supabase.from("deals").select("*").eq("status", "fechado"); return data || []; },
  });

  const { data: leads } = useQuery({
    queryKey: ["leads-team"],
    queryFn: async () => { const { data } = await supabase.from("leads").select("*"); return data || []; },
  });

  const deleteUser = useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke("manage-users", {
        body: { action: "delete", user_id: userId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["profiles"] }); qc.invalidateQueries({ queryKey: ["all-users"] }); toast.success("Membro removido da elite!"); },
    onError: (e: any) => toast.error(e.message),
  });

  const mDeals = deals ? filterByMonth(deals, month, year, "data_fechamento") : [];
  const mLeads = leads ? filterByMonth(leads, month, year, "created_at") : [];

  const members = profiles?.map((p) => {
    const userRole = roles?.find((r) => r.user_id === p.user_id);
    const userDeals = mDeals.filter((d) => d.closer_id === p.user_id);
    const userLeads = mLeads.filter((l) => l.responsavel_id === p.user_id);
    
    const revenue = userDeals.reduce((a, b) => a + Number(b.valor), 0);
    const commission = revenue * ((p as any).comissao_percentual / 100);
    const cost = Number((p as any).salario || 0) + commission;
    const roi = cost > 0 ? (revenue / cost).toFixed(1) : "∞";

    return {
      ...p,
      role: userRole?.role || "—",
      deals: userDeals.length,
      leads: userLeads.length,
      revenue,
      commission,
      salario: (p as any).salario || 0,
      cost,
      roi,
      initials: p.nome ? p.nome.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) : "??",
    };
  }).sort((a, b) => b.revenue - a.revenue) || [];

  const chartData = members.slice(0, 8).map((m) => ({ name: m.nome?.split(" ")[0] || "?", revenue: m.revenue, cost: m.cost }));

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
        <div className="flex items-center justify-between border-b border-white/5 pb-8">
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-[0.25em]">Governança de Elite</h1>
            <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-[0.3em] opacity-80">ArcanjosCompany • Quadro de Operadores</p>
          </div>
          <div className="flex items-center gap-4">
            <MonthFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 glass-panel rounded-[2rem] p-8 border-white/5 relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-primary" strokeWidth={2.5} />
                <h3 className="text-[12px] font-black text-white uppercase tracking-[0.2em]">Fluxo de Performance</h3>
              </div>
              <div className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Receita Gerada vs Custo Ocupacional</div>
            </div>
            
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                    content={({ active, payload }) => {
                      if (!active || !payload) return null;
                      return (
                        <div className="glass-panel p-4 rounded-xl border-white/10 shadow-2xl backdrop-blur-xl">
                          <p className="text-[10px] font-black text-white uppercase tracking-widest mb-1">{payload[0]?.payload.name}</p>
                          <div className="space-y-1">
                            <p className="text-xs text-primary font-bold">Produção: {formatCurrency(payload[0]?.value as number)}</p>
                            <p className="text-[10px] text-white/40">Custo Total: {formatCurrency(payload[1]?.value as number)}</p>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="revenue" fill="url(#colorRev)" radius={[6, 6, 0, 0]} barSize={24}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={1} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      </linearGradient>
                    </defs>
                  </Bar>
                  <Bar dataKey="cost" fill="rgba(255,255,255,0.1)" radius={[6, 6, 0, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="glass-panel rounded-[2rem] p-8 border-white/5 bg-primary/[0.02] flex flex-col justify-between"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-primary" strokeWidth={2.5} />
                <h3 className="text-[12px] font-black text-white uppercase tracking-[0.2em]">Status da Unidade</h3>
              </div>
              
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-widest block mb-1">Total de Membros Ativos</span>
                  <div className="text-2xl font-black text-white">{members.length} Operadores</div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-widest block mb-1">Investimento em Folha (Mês)</span>
                  <div className="text-2xl font-black text-primary">{formatCurrency(members.reduce((a, b) => a + b.cost, 0))}</div>
                </div>
                <div className="p-4 rounded-2xl bg-positive/5 border border-positive/10">
                  <span className="text-[9px] font-black text-positive/40 uppercase tracking-widest block mb-1">MRR Retido via Performance</span>
                  <div className="text-2xl font-black text-positive">{formatCurrency(members.reduce((a, b) => a + b.revenue, 0))}</div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/5">
              <p className="text-[8px] font-bold text-white/20 uppercase tracking-[0.4em] text-center italic">Monitoramento de Alta Fidelidade</p>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {members.map((m, i) => (
            <motion.div 
              key={m.id} 
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              onMouseEnter={() => playSound('hover')}
              className={`glass-panel rounded-[2.5rem] p-8 border-white/5 relative overflow-hidden group cursor-default ${i === 0 && m.revenue > 0 ? "shadow-[0_0_40px_rgba(220,38,38,0.15)] border-primary/20" : ""}`}
            >
              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className={`h-16 w-16 rounded-2xl flex items-center justify-center text-xl font-black relative z-10 ${i === 0 ? "bg-primary text-white" : "bg-white/5 text-white/60"}`}>
                      {(m as any).avatar_url ? (
                        <img src={(m as any).avatar_url} className="h-full w-full object-cover rounded-2xl" alt="" />
                      ) : m.initials}
                    </div>
                    {i === 0 && m.revenue > 0 && (
                       <div className="absolute -top-2 -right-2 h-6 w-6 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg border-4 border-[#0a0a0a] z-20 animate-bounce">
                         <Award className="h-3 w-3 text-black" strokeWidth={3} />
                       </div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white group-hover:text-primary transition-colors uppercase tracking-tight">{m.nome || "Anônimo"}</h4>
                    <span className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em]">{m.role} • Ativo</span>
                  </div>
                </div>
                {role === 'admin' && m.user_id !== (supabase as any).auth?.user?.id && (
                  <button 
                    onClick={() => { if(confirm("Remover dos registros de elite?")) deleteUser.mutate(m.user_id); }}
                    className="p-3 rounded-2xl bg-white/5 text-white/20 hover:text-primary hover:bg-primary/10 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <UserX className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-3xl bg-white/[0.02] border border-white/5 group-hover:bg-primary/[0.03] group-hover:border-primary/20 transition-all">
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-widest block mb-2 flex items-center gap-2">
                    <TrendingUp className="h-3 w-3" /> Receita
                  </span>
                  <div className="text-lg font-black text-white tabular-nums tracking-tighter">{formatCurrency(m.revenue)}</div>
                </div>
                <div className="p-4 rounded-3xl bg-white/[0.02] border border-white/5 group-hover:bg-primary/[0.03] group-hover:border-primary/20 transition-all">
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-widest block mb-2 flex items-center gap-2">
                    <Target className="h-3 w-3" /> Eficiência
                  </span>
                  <div className="text-lg font-black text-white tabular-nums tracking-tighter">{m.roi}x <span className="text-[10px] text-white/40">ROI</span></div>
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-white/5">
                <div className="flex justify-between items-center px-1">
                  <div className="flex items-center gap-2">
                    <Wallet className="h-3.5 w-3.5 text-white/40" />
                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Custo Base</span>
                  </div>
                  <span className="text-[11px] font-black text-white tabular-nums">{formatCurrency(m.salario)}</span>
                </div>
                <div className="flex justify-between items-center px-1">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-3.5 w-3.5 text-white/40" />
                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Comissão Acum.</span>
                  </div>
                  <span className="text-[11px] font-black text-white tabular-nums">{formatCurrency(m.commission)}</span>
                </div>
              </div>

              <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-[10pt] font-black text-white/5 uppercase vertical-text tracking-[1em]">governança</p>
              </div>
            </motion.div>
          ))}
          
          {members.length === 0 && (
            <div className="col-span-full py-20 bg-white/[0.02] rounded-[3rem] border border-dashed border-white/10 text-center">
              <Users className="h-8 w-8 text-white/20 mx-auto mb-4" />
              <p className="text-[10px] text-white/30 uppercase font-black tracking-[0.3em]">Nenhum operador registrado no diretório de elite</p>
            </div>
          )}
        </div>
      </motion.div>
    </AppLayout>
  );
}
