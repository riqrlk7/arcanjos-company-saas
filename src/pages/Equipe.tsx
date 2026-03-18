import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { MonthFilter, filterByMonth } from "@/components/MonthFilter";
import { useState } from "react";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Equipe() {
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

  const mDeals = deals ? filterByMonth(deals, month, year) : [];
  const mLeads = leads ? filterByMonth(leads, month, year) : [];

  const members = profiles?.map((p) => {
    const userRole = roles?.find((r) => r.user_id === p.user_id);
    const userDeals = mDeals.filter((d) => d.closer_id === p.user_id);
    const userLeads = mLeads.filter((l) => l.responsavel_id === p.user_id);
    const revenue = userDeals.reduce((a, b) => a + Number(b.valor), 0);

    return {
      ...p,
      role: userRole?.role || "—",
      deals: userDeals.length,
      leads: userLeads.length,
      revenue,
      initials: p.nome ? p.nome.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) : "??",
    };
  }).sort((a, b) => b.revenue - a.revenue) || [];

  const chartData = members.slice(0, 6).map((m) => ({ name: m.nome?.split(" ")[0] || "?", vendas: m.revenue }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload) return null;
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-card text-sm">
        <p className="text-foreground font-medium">{formatCurrency(payload[0]?.value || 0)}</p>
      </div>
    );
  };

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">Equipe</h1>
            <p className="text-sm text-muted-foreground mt-1">Performance e ranking</p>
          </div>
          <MonthFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y); }} />
        </div>

        {chartData.length > 0 && (
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="text-sm font-medium text-foreground mb-6">Receita por Membro</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="vendas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m, i) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className={`bg-card border border-border rounded-xl p-5 shadow-card card-hover ${i === 0 && m.revenue > 0 ? "glow-red" : ""}`}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold ${i === 0 ? "bg-primary/20 text-primary" : "bg-secondary text-foreground"}`}>{m.initials}</div>
                <div>
                  <div className="text-sm font-medium text-foreground">{m.nome || "Sem nome"}</div>
                  <div className="text-xs text-muted-foreground uppercase">{m.role}</div>
                </div>
                {i === 0 && m.revenue > 0 && <span className="ml-auto text-xs font-medium text-primary">🏆 Top</span>}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <span className="metric-label">Receita</span>
                  <div className="text-sm font-semibold text-foreground mt-0.5 tabular-nums">{formatCurrency(m.revenue)}</div>
                </div>
                <div>
                  <span className="metric-label">Deals</span>
                  <div className="text-sm font-semibold text-foreground mt-0.5 tabular-nums">{m.deals}</div>
                </div>
                <div>
                  <span className="metric-label">Leads</span>
                  <div className="text-sm font-semibold text-foreground mt-0.5 tabular-nums">{m.leads}</div>
                </div>
              </div>
            </motion.div>
          ))}
          {members.length === 0 && (
            <div className="col-span-full bg-card border border-border rounded-xl p-8 shadow-card text-center">
              <p className="text-sm text-muted-foreground">Nenhum membro encontrado</p>
            </div>
          )}
        </div>
      </motion.div>
    </AppLayout>
  );
}
