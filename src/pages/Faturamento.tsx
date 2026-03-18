import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MonthFilter, filterByMonth } from "@/components/MonthFilter";
import { useState } from "react";
import { playSound } from "@/utils/sounds";
import { DollarSign, ArrowUpCircle, ArrowDownCircle, Receipt, History, Wallet } from "lucide-react";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Faturamento() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const { data: billing } = useQuery({
    queryKey: ["billing-all"],
    queryFn: async () => { 
      const { data } = await supabase.from("billing").select("*").order("data", { ascending: false }); 
      return (data || []) as any[];
    },
  });

  const { data: profiles } = useQuery({
    queryKey: ["profiles-faturamento"],
    queryFn: async () => { 
      const { data } = await supabase.from("profiles").select("*"); 
      return (data || []) as any[]; 
    },
  });

  const { data: deals } = useQuery({
    queryKey: ["deals-faturamento"],
    queryFn: async () => { 
      const { data } = await supabase.from("deals").select("valor, closer_id, data_fechamento, status").eq("status", "fechado"); 
      return (data || []) as any[]; 
    },
  });

  const filtered = billing ? filterByMonth(billing, month, year, "data") : [];
  const mDeals = deals ? filterByMonth(deals, month, year, "data_fechamento") : [];
  
  // Calculate Salaries and Commissions
  const totalSalarios = profiles?.reduce((a, b) => a + Number((b as any).salario || 0), 0) || 0;
  const totalComissoes = mDeals.reduce((acc, d) => {
    const profile = profiles?.find(p => p.user_id === d.closer_id);
    const perc = (profile as any)?.comissao_percentual || 0;
    return acc + (Number(d.valor) * (perc / 100));
  }, 0);
  
  const payrollCost = totalSalarios + totalComissoes;

  const totalBruto = filtered.filter((b) => b.tipo === "entrada").reduce((a, b) => a + Number(b.valor), 0);
  const totalOutrosGastos = filtered.filter((b) => b.tipo === "saida").reduce((a, b) => a + Number(b.valor), 0);
  const totalSaida = totalOutrosGastos + payrollCost;
  const totalLiquido = totalBruto - totalSaida;

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
        <div className="flex items-center justify-between border-b border-border pb-8">
          <div>
            <h1 className="text-3xl font-black text-foreground uppercase tracking-[0.2em]">Controladoria Executiva</h1>
            <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-[0.3em] opacity-80">ArcanjosCompany • Fluxo de Capital</p>
          </div>
          <MonthFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            onMouseEnter={() => playSound('hover')}
            className="glass-panel rounded-3xl p-6 border-primary/10 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -mr-12 -mt-12" />
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <ArrowUpCircle className="h-5 w-5 text-primary" strokeWidth={2.5} />
              </div>
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Receita Bruta</span>
            </div>
            <div className="text-3xl font-black text-foreground tracking-tighter group-hover:text-primary transition-colors">
              {formatCurrency(totalBruto)}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            onMouseEnter={() => playSound('hover')}
            className="glass-panel rounded-3xl p-6 border-positive/10 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-positive/5 rounded-full blur-2xl -mr-12 -mt-12" />
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-positive/10 border border-positive/20">
                <Wallet className="h-5 w-5 text-positive" strokeWidth={2.5} />
              </div>
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Receita Líquida</span>
            </div>
            <div className="text-3xl font-black text-foreground tracking-tighter group-hover:text-positive transition-colors">
              {formatCurrency(totalLiquido)}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            onMouseEnter={() => playSound('hover')}
            className="glass-panel rounded-3xl p-6 border-destructive/10 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-destructive/5 rounded-full blur-2xl -mr-12 -mt-12" />
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-destructive/10 border border-destructive/20">
                <ArrowDownCircle className="h-5 w-5 text-destructive" strokeWidth={2.5} />
              </div>
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Saídas Provisórias</span>
            </div>
            <div className="text-3xl font-black text-foreground tracking-tighter group-hover:text-destructive transition-colors">
              {formatCurrency(totalSaida)}
            </div>
            <div className="mt-2 flex items-center justify-between text-[9px] font-bold text-white/30 uppercase tracking-widest">
              <span>Folha + Comissões:</span>
              <span className="text-destructive/60">{formatCurrency(payrollCost)}</span>
            </div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-panel rounded-[2rem] overflow-hidden border-border/50 shadow-2xl"
        >
          <div className="p-8 border-b border-border bg-accent/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <History className="h-5 w-5 text-primary" strokeWidth={2.5} />
              <h3 className="text-[12px] font-black text-foreground uppercase tracking-[0.2em]">Histórico de Transações</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-[9px] font-bold text-primary uppercase tracking-widest px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
                Resumo de Folha: {formatCurrency(payrollCost)}
              </div>
              <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest px-3 py-1 bg-accent/30 rounded-full border border-border">
                {filtered.length} Registros Operacionais
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-border bg-accent/10">
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Descrição Operacional</th>
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Natureza</th>
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Valor Nominal</th>
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Data Efetiva</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => (
                  <tr 
                    key={b.id} 
                    onMouseEnter={() => playSound('hover')}
                    className="border-t border-border hover:bg-accent/40 transition-colors group cursor-default"
                  >
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-accent/50 border border-border group-hover:border-primary/20 transition-colors">
                          <Receipt className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                        </div>
                        <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{b.descricao || "Operação Corporativa"}</span>
                      </div>
                    </td>
                    <td className="p-5">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${b.tipo === "entrada" ? "bg-positive/10 text-positive border border-positive/20" : "bg-destructive/10 text-destructive border border-destructive/20"}`}>
                        {b.tipo === "entrada" ? "Crédito" : "Débito"}
                      </span>
                    </td>
                    <td className="p-5 text-sm font-black text-foreground tabular-nums tracking-tight group-hover:scale-105 transition-transform origin-left">
                      {formatCurrency(Number(b.valor))}
                    </td>
                    <td className="p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      {new Date(b.data).toLocaleDateString("pt-BR", { day: '2-digit', month: 'long', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-20 text-center">
                      <div className="h-16 w-16 rounded-3xl bg-accent/30 border border-border flex items-center justify-center mx-auto mb-4">
                        <History className="h-6 w-6 text-muted-foreground/30" />
                      </div>
                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Nenhum registro consolidado neste ciclo</p>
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
