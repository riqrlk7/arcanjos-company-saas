import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MonthFilter, filterByMonth } from "@/components/MonthFilter";
import { useState } from "react";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Faturamento() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const { data: billing } = useQuery({
    queryKey: ["billing-all"],
    queryFn: async () => { const { data } = await supabase.from("billing").select("*").order("data", { ascending: false }); return data || []; },
  });

  const filtered = billing ? filterByMonth(billing, month, year, "data") : [];
  const totalBruto = filtered.filter((b) => b.tipo === "entrada").reduce((a, b) => a + Number(b.valor), 0);
  const totalSaida = filtered.filter((b) => b.tipo === "saida").reduce((a, b) => a + Number(b.valor), 0);

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">Faturamento</h1>
            <p className="text-sm text-muted-foreground mt-1">Receitas e despesas do sistema</p>
          </div>
          <MonthFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-xl p-5 shadow-card">
            <span className="metric-label">Receita Bruta</span>
            <div className="metric-value mt-2 text-primary">{formatCurrency(totalBruto)}</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-5 shadow-card">
            <span className="metric-label">Receita Líquida</span>
            <div className="metric-value mt-2 text-positive">{formatCurrency(totalBruto - totalSaida)}</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-5 shadow-card">
            <span className="metric-label">Saídas</span>
            <div className="metric-value mt-2 text-destructive">{formatCurrency(totalSaida)}</div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-medium text-foreground">Histórico</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-border">
                  <th className="metric-label p-4">Descrição</th>
                  <th className="metric-label p-4">Tipo</th>
                  <th className="metric-label p-4">Valor</th>
                  <th className="metric-label p-4">Data</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id} className="border-t border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="p-4 text-sm text-foreground">{b.descricao || "—"}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium ${b.tipo === "entrada" ? "bg-positive/10 text-positive" : "bg-destructive/10 text-destructive"}`}>
                        {b.tipo}
                      </span>
                    </td>
                    <td className="p-4 text-sm font-medium text-foreground tabular-nums">{formatCurrency(Number(b.valor))}</td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(b.data).toLocaleDateString("pt-BR")}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={4} className="p-8 text-center text-sm text-muted-foreground">Nenhum registro neste mês</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </AppLayout>
  );
}
