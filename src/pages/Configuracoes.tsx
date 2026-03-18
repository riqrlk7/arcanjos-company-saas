import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { Settings, User, Bell, Shield, Palette, UserPlus, Trash2, Edit2, Save, X, Target } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

type Section = "perfil" | "usuarios" | "metas" | "seguranca" | "aparencia" | "notificacoes" | null;

export default function Configuracoes() {
  const { role, user } = useAuth();
  const qc = useQueryClient();
  const [section, setSection] = useState<Section>(null);

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Configurações</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie sua conta e preferências</p>
        </div>

        {section === null ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: User, key: "perfil" as Section, label: "Perfil", desc: "Nome e informações pessoais" },
              ...(role === "admin" ? [{ icon: UserPlus, key: "usuarios" as Section, label: "Gerenciar Usuários", desc: "Criar, editar e excluir usuários" }] : []),
              ...(role === "admin" ? [{ icon: Target, key: "metas" as Section, label: "Metas", desc: "Definir metas diárias, semanais e mensais" }] : []),
              { icon: Shield, key: "seguranca" as Section, label: "Segurança", desc: "Alterar senha" },
              { icon: Palette, key: "aparencia" as Section, label: "Aparência", desc: "Tema e personalização" },
              { icon: Bell, key: "notificacoes" as Section, label: "Notificações", desc: "Preferências de alertas" },
            ].map((s, i) => (
              <motion.div key={s.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                onClick={() => setSection(s.key)}
                className="bg-card border border-border rounded-xl p-5 shadow-card card-hover cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                    <s.icon className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{s.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{s.desc}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div>
            <button onClick={() => setSection(null)} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">
              ← Voltar
            </button>
            {section === "perfil" && <PerfilSection />}
            {section === "usuarios" && <UsuariosSection />}
            {section === "metas" && <MetasSection />}
            {section === "seguranca" && <SegurancaSection />}
            {section === "aparencia" && <AparenciaSection />}
            {section === "notificacoes" && <NotificacoesSection />}
          </div>
        )}
      </motion.div>
    </AppLayout>
  );
}

function PerfilSection() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });
  const [nome, setNome] = useState("");
  const [editing, setEditing] = useState(false);

  const updateProfile = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("profiles").update({ nome }).eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["my-profile"] }); setEditing(false); toast.success("Perfil atualizado!"); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-4">
      <h3 className="text-sm font-medium text-foreground">Meu Perfil</h3>
      <div className="space-y-3">
        <div>
          <label className="text-xs text-muted-foreground">Email</label>
          <p className="text-sm text-foreground">{user?.email}</p>
        </div>
        <div>
          <label className="text-xs text-muted-foreground">Nome</label>
          {editing ? (
            <div className="flex items-center gap-2 mt-1">
              <input value={nome} onChange={(e) => setNome(e.target.value)} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary flex-1" />
              <button onClick={() => updateProfile.mutate()} className="px-3 py-2 bg-primary text-primary-foreground text-sm rounded-lg"><Save className="h-4 w-4" /></button>
              <button onClick={() => setEditing(false)} className="px-3 py-2 bg-secondary text-foreground text-sm rounded-lg"><X className="h-4 w-4" /></button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <p className="text-sm text-foreground">{profile?.nome || "—"}</p>
              <button onClick={() => { setNome(profile?.nome || ""); setEditing(true); }} className="text-muted-foreground hover:text-foreground"><Edit2 className="h-3.5 w-3.5" /></button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UsuariosSection() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", nome: "", role: "sdr" });

  const { data: users, isLoading } = useQuery({
    queryKey: ["all-users"],
    queryFn: async () => {
      const { data } = await supabase.functions.invoke("manage-users", { body: { action: "list" } });
      return data as Array<{ id: string; email: string; nome: string; role: string | null; created_at: string }>;
    },
  });

  const createUser = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("manage-users", {
        body: { action: "create", ...form },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["all-users"] }); setShowAdd(false); setForm({ email: "", password: "", nome: "", role: "sdr" }); toast.success("Usuário criado!"); },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteUser = useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke("manage-users", {
        body: { action: "delete", user_id: userId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["all-users"] }); toast.success("Usuário excluído!"); },
    onError: (e: any) => toast.error(e.message),
  });

  const roleLabels: Record<string, string> = { admin: "Admin", sdr: "SDR", closer: "Closer" };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">Gerenciar Usuários</h3>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90">
          {showAdd ? "Cancelar" : "Novo Usuário"}
        </button>
      </div>

      {showAdd && (
        <div className="bg-card border border-border rounded-xl p-5 shadow-card space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <input placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            <input placeholder="Senha" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="sdr">SDR</option>
              <option value="closer">Closer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button onClick={() => createUser.mutate()} disabled={!form.email || !form.password || !form.nome} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90 disabled:opacity-50">
            {createUser.isPending ? "Criando..." : "Criar Usuário"}
          </button>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left border-b border-border">
              <th className="metric-label p-4">Nome</th>
              <th className="metric-label p-4">Email</th>
              <th className="metric-label p-4">Função</th>
              <th className="metric-label p-4">Criado em</th>
              <th className="metric-label p-4">Ações</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((u) => (
              <tr key={u.id} className="border-t border-border/50 hover:bg-secondary/30 transition-colors">
                <td className="p-4 text-sm font-medium text-foreground">{u.nome || "—"}</td>
                <td className="p-4 text-sm text-muted-foreground">{u.email}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium ${u.role === "admin" ? "bg-primary/10 text-primary" : "bg-secondary text-foreground"}`}>
                    {u.role ? roleLabels[u.role] || u.role : "—"}
                  </span>
                </td>
                <td className="p-4 text-sm text-muted-foreground">{new Date(u.created_at).toLocaleDateString("pt-BR")}</td>
                <td className="p-4">
                  {u.id !== user?.id && (
                    <button onClick={() => { if (confirm(`Excluir ${u.nome || u.email}?`)) deleteUser.mutate(u.id); }}
                      className="text-destructive hover:text-destructive/80 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {isLoading && <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Carregando...</td></tr>}
            {!isLoading && (!users || users.length === 0) && <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Nenhum usuário</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MetasSection() {
  const qc = useQueryClient();
  const { data: goals } = useQuery({
    queryKey: ["goals"],
    queryFn: async () => { const { data } = await supabase.from("goals").select("*"); return data || []; },
  });

  const goalTypes = [
    { tipo: "diaria", label: "Meta Diária" },
    { tipo: "semanal", label: "Meta Semanal" },
    { tipo: "mensal", label: "Meta Mensal" },
  ];

  const [editingGoal, setEditingGoal] = useState<string | null>(null);
  const [goalValue, setGoalValue] = useState("");

  const upsertGoal = useMutation({
    mutationFn: async (tipo: string) => {
      const existing = goals?.find((g) => g.tipo === tipo);
      if (existing) {
        const { error } = await supabase.from("goals").update({ valor: parseFloat(goalValue) }).eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("goals").insert({ tipo, valor: parseFloat(goalValue) });
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["goals"] }); setEditingGoal(null); toast.success("Meta atualizada!"); },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteGoal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("goals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["goals"] }); toast.success("Meta removida!"); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-foreground">Definir Metas</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {goalTypes.map((gt) => {
          const goal = goals?.find((g) => g.tipo === gt.tipo);
          const isEditing = editingGoal === gt.tipo;

          return (
            <div key={gt.tipo} className="bg-card border border-border rounded-xl p-5 shadow-card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-foreground">{gt.label}</span>
                {goal && !isEditing && (
                  <button onClick={() => deleteGoal.mutate(goal.id)} className="text-destructive hover:text-destructive/80">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {isEditing ? (
                <div className="space-y-2">
                  <input type="number" placeholder="Valor (R$)" value={goalValue} onChange={(e) => setGoalValue(e.target.value)}
                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                  <div className="flex gap-2">
                    <button onClick={() => upsertGoal.mutate(gt.tipo)} className="px-3 py-1.5 bg-primary text-primary-foreground text-xs rounded-lg">Salvar</button>
                    <button onClick={() => setEditingGoal(null)} className="px-3 py-1.5 bg-secondary text-foreground text-xs rounded-lg">Cancelar</button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-lg font-semibold text-foreground tabular-nums">
                    {goal ? formatCurrency(Number(goal.valor)) : "Não definida"}
                  </div>
                  <button onClick={() => { setGoalValue(goal ? String(goal.valor) : ""); setEditingGoal(gt.tipo); }}
                    className="mt-2 text-xs text-primary hover:underline">
                    {goal ? "Editar" : "Definir meta"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SegurancaSection() {
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const changePassword = useMutation({
    mutationFn: async () => {
      if (newPass !== confirmPass) throw new Error("As senhas não coincidem");
      if (newPass.length < 6) throw new Error("Mínimo 6 caracteres");
      const { error } = await supabase.auth.updateUser({ password: newPass });
      if (error) throw error;
    },
    onSuccess: () => { setCurrentPass(""); setNewPass(""); setConfirmPass(""); toast.success("Senha alterada!"); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-4 max-w-md">
      <h3 className="text-sm font-medium text-foreground">Alterar Senha</h3>
      <div className="space-y-3">
        <input type="password" placeholder="Nova senha" value={newPass} onChange={(e) => setNewPass(e.target.value)}
          className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <input type="password" placeholder="Confirmar nova senha" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)}
          className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
      </div>
      <button onClick={() => changePassword.mutate()} disabled={!newPass || !confirmPass}
        className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90 disabled:opacity-50">
        {changePassword.isPending ? "Alterando..." : "Alterar Senha"}
      </button>
    </div>
  );
}

function AparenciaSection() {
  // For now this project uses a dark theme. We can add a theme toggle.
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return document.documentElement.classList.contains("light") ? "light" : "dark";
  });

  const toggleTheme = (t: "dark" | "light") => {
    setTheme(t);
    if (t === "light") {
      document.documentElement.classList.add("light");
      localStorage.setItem("theme", "light");
    } else {
      document.documentElement.classList.remove("light");
      localStorage.setItem("theme", "dark");
    }
    toast.success(`Tema ${t === "dark" ? "escuro" : "claro"} ativado!`);
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-4 max-w-md">
      <h3 className="text-sm font-medium text-foreground">Tema</h3>
      <div className="flex gap-3">
        {(["dark", "light"] as const).map((t) => (
          <button key={t} onClick={() => toggleTheme(t)}
            className={`flex-1 p-4 rounded-lg border text-sm font-medium transition-colors capitalize ${theme === t ? "border-primary bg-primary/10 text-primary" : "border-border bg-secondary text-muted-foreground hover:text-foreground"}`}>
            {t === "dark" ? "🌙 Escuro" : "☀️ Claro"}
          </button>
        ))}
      </div>
    </div>
  );
}

function NotificacoesSection() {
  const [prefs, setPrefs] = useState({
    newLead: true,
    dealClosed: true,
    goalReached: true,
    dailyReport: false,
  });

  const toggle = (key: keyof typeof prefs) => {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
    toast.success("Preferência atualizada!");
  };

  const items = [
    { key: "newLead" as const, label: "Novo lead adicionado", desc: "Receba um alerta quando um novo lead for criado" },
    { key: "dealClosed" as const, label: "Deal fechado", desc: "Notificação quando uma venda for concluída" },
    { key: "goalReached" as const, label: "Meta atingida", desc: "Alerta ao alcançar uma meta definida" },
    { key: "dailyReport" as const, label: "Relatório diário", desc: "Resumo automático no final do dia" },
  ];

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-4 max-w-lg">
      <h3 className="text-sm font-medium text-foreground">Preferências de Notificação</h3>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.key} className="flex items-center justify-between py-2">
            <div>
              <div className="text-sm text-foreground">{item.label}</div>
              <div className="text-xs text-muted-foreground">{item.desc}</div>
            </div>
            <button onClick={() => toggle(item.key)}
              className={`w-10 h-5 rounded-full transition-colors relative ${prefs[item.key] ? "bg-primary" : "bg-secondary"}`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-foreground transition-transform ${prefs[item.key] ? "left-5" : "left-0.5"}`} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
