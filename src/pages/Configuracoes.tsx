import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { Settings, User, Bell, Shield, Palette, UserPlus, Trash2, Edit2, Save, X, Target, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { playSound } from "@/utils/sounds";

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
                className="glass-panel rounded-2xl p-5 card-hover cursor-pointer">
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

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Loader2 } from "lucide-react";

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
  const [email, setEmail] = useState("");
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const updateProfile = useMutation({
    mutationFn: async () => {
      // Update profile name
      if (nome !== profile?.nome) {
        const { error } = await supabase.from("profiles").update({ nome }).eq("user_id", user!.id);
        if (error) throw error;
      }
      
      // Update auth email if changed
      if (email !== user?.email && email.trim() !== "") {
        const { error: emailError } = await supabase.auth.updateUser({ email });
        if (emailError) throw emailError;
        toast.info("Verifique seu novo email para confirmar a alteração.");
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["my-profile"] }); setEditing(false); toast.success("Perfil atualizado!"); },
    onError: (e: any) => toast.error(e.message),
  });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      const file = event.target.files?.[0];
      if (!file) return;

      const fileExt = file.name.split('.').pop();
      const filePath = `${user!.id}-${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase.from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', user!.id);

      if (updateError) throw updateError;

      qc.invalidateQueries({ queryKey: ["my-profile"] });
      toast.success("Foto de perfil atualizada!");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  const initials = profile?.nome
    ? profile.nome.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || "??";

  return (
    <div className="glass-panel rounded-2xl p-6 space-y-6">
      <div className="flex flex-col items-center gap-4 mb-2">
        <div className="relative group">
          <Avatar className="h-24 w-24 rounded-2xl border-2 border-primary/20 shadow-2xl bg-primary/10 overflow-hidden">
            <AvatarImage src={profile?.avatar_url} className="object-cover" />
            <AvatarFallback className="text-2xl font-bold text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <label 
            htmlFor="avatar-upload"
            className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-2xl border border-primary/40 backdrop-blur-sm"
          >
            {uploading ? (
              <Loader2 className="h-6 w-6 text-primary animate-spin" />
            ) : (
              <Camera className="h-6 w-6 text-primary" />
            )}
            <input 
              type="file" 
              id="avatar-upload" 
              accept="image/*" 
              className="hidden" 
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </label>
        </div>
        <div className="text-center">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-widest">Informações Pessoais</h3>
          <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Gerencie seu perfil executivo</p>
        </div>
      </div>

      <div className="space-y-4 pt-2 border-t border-white/5">
        <div>
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5">Email Corporativo</label>
          {editing ? (
             <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Novo Email" className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary w-full" />
          ) : (
            <p className="text-sm text-foreground font-medium">{user?.email}</p>
          )}
        </div>
        <div>
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5">Nome Completo</label>
          {editing ? (
            <div className="flex items-center gap-2">
              <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Novo Nome" className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary flex-1" />
              <button onClick={() => updateProfile.mutate()} className="p-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"><Save className="h-4 w-4" /></button>
              <button onClick={() => setEditing(false)} className="p-2 bg-white/10 text-foreground rounded-lg hover:bg-white/20 transition-colors"><X className="h-4 w-4" /></button>
            </div>
          ) : (
            <div className="flex items-center gap-2 group/name">
              <p className="text-sm text-foreground font-medium">{profile?.nome || "—"}</p>
              <button onClick={() => { setNome(profile?.nome || ""); setEmail(user?.email || ""); setEditing(true); }} className="text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover/name:opacity-100"><Edit2 className="h-3.5 w-3.5" /></button>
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
  const [form, setForm] = useState({ 
    email: "", 
    password: "", 
    nome: "", 
    role: "sdr", 
    salario: 0, 
    comissao_percentual: 0 
  });
  const [editingUser, setEditingUser] = useState<string | null>(null);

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
    onSuccess: () => { 
      qc.invalidateQueries({ queryKey: ["all-users"] }); 
      setShowAdd(false); 
      setForm({ email: "", password: "", nome: "", role: "sdr", salario: 0, comissao_percentual: 0 }); 
      toast.success("Usuário criado!"); 
    },
    onError: (e: any) => toast.error(e.message),
  });

  const updateUser = useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke("manage-users", {
        body: { 
          action: "update_role", 
          user_id: userId, 
          role: form.role,
          salario: form.salario,
          comissao_percentual: form.comissao_percentual
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
    },
    onSuccess: () => { 
      qc.invalidateQueries({ queryKey: ["all-users"] }); 
      setEditingUser(null); 
      setForm({ email: "", password: "", nome: "", role: "sdr", salario: 0, comissao_percentual: 0 });
      toast.success("Usuário atualizado!"); 
    },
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
        <div className="glass-panel rounded-2xl p-6 space-y-4 border-primary/20 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Nome Completo</label>
              <input placeholder="Ex: João Silva" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">E-mail Corporativo</label>
              <input placeholder="joao@arcanjos.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Senha Temporária</label>
              <input placeholder="••••••••" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Cargo/Função</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="sdr">SDR</option>
                <option value="closer">Closer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Salário Fixo (R$)</label>
              <input type="number" placeholder="2500" value={form.salario} onChange={(e) => setForm({ ...form, salario: parseFloat(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Comissão (%)</label>
              <input type="number" placeholder="5" value={form.comissao_percentual} onChange={(e) => setForm({ ...form, comissao_percentual: parseFloat(e.target.value) || 0 })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button onClick={() => createUser.mutate()} disabled={!form.email || !form.password || !form.nome} className="px-6 py-2.5 bg-primary text-white text-xs font-black uppercase tracking-widest rounded-xl hover:opacity-90 disabled:opacity-50 shadow-lg shadow-primary/20">
              {createUser.isPending ? "Processando..." : "Finalizar Cadastro"}
            </button>
          </div>
        </div>
      )}

      <div className="glass-panel rounded-[2rem] overflow-hidden border-white/5 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left border-b border-white/5 bg-white/[0.02]">
                <th className="p-5 text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Identidade</th>
                <th className="p-5 text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Função</th>
                <th className="p-5 text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Remuneração</th>
                <th className="p-5 text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Ações</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((u) => {
                const isEditing = editingUser === u.id;
                return (
                  <tr key={u.id} className="border-t border-white/5 hover:bg-white/[0.03] transition-colors group">
                    <td className="p-5">
                      <div>
                        <div className="text-sm font-bold text-white group-hover:text-primary transition-colors">{u.nome || "—"}</div>
                        <div className="text-[10px] text-white/40 font-medium lowercase tracking-wide mt-0.5">{u.email}</div>
                      </div>
                    </td>
                    <td className="p-5">
                      {isEditing ? (
                        <select 
                          value={form.role} 
                          onChange={(e) => setForm({ ...form, role: e.target.value })}
                          className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                        >
                          <option value="sdr">SDR</option>
                          <option value="closer">Closer</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${u.role === "admin" ? "bg-primary/10 text-primary border border-primary/20" : "bg-white/5 text-white/60 border border-white/10"}`}>
                          {u.role ? roleLabels[u.role] || u.role : "Desconhecido"}
                        </span>
                      )}
                    </td>
                    <td className="p-5">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <input 
                            type="number" 
                            value={form.salario} 
                            onChange={(e) => setForm({ ...form, salario: parseFloat(e.target.value) || 0 })}
                            className="w-20 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
                            placeholder="Salário"
                          />
                          <input 
                            type="number" 
                            value={form.comissao_percentual} 
                            onChange={(e) => setForm({ ...form, comissao_percentual: parseFloat(e.target.value) || 0 })}
                            className="w-16 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
                            placeholder="%"
                          />
                        </div>
                      ) : (
                        <div className="flex flex-col">
                          <span className="text-xs font-black text-white tabular-nums tracking-tighter">
                            {formatCurrency((u as any).salario || 0)}
                          </span>
                          <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest">
                            + {(u as any).comissao_percentual || 0}% Comiss.
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        {isEditing ? (
                          <>
                            <button onClick={() => updateUser.mutate(u.id)} className="p-2 bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition-colors">
                              <Save className="h-4 w-4" />
                            </button>
                            <button onClick={() => setEditingUser(null)} className="p-2 bg-white/5 text-white/40 rounded-lg hover:bg-white/10 transition-colors">
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              onClick={() => {
                                setEditingUser(u.id);
                                setForm({
                                  ...form,
                                  role: u.role || "sdr",
                                  salario: (u as any).salario || 0,
                                  comissao_percentual: (u as any).comissao_percentual || 0
                                });
                              }}
                              className="p-2 text-white/30 hover:text-primary transition-colors hover:bg-white/5 rounded-lg"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            {u.id !== user?.id && (
                              <button 
                                onClick={() => { if (confirm(`Confirmar exclusão de ${u.nome || u.email}?`)) deleteUser.mutate(u.id); }}
                                className="p-2 text-white/20 hover:text-destructive transition-colors hover:bg-destructive/5 rounded-lg"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {isLoading && <tr><td colSpan={5} className="p-20 text-center"><Loader2 className="h-6 w-6 text-primary animate-spin mx-auto" /><p className="text-[10px] text-white/30 font-black uppercase tracking-[0.3em] mt-4">Sincronizando Banco de Dados...</p></td></tr>}
              {!isLoading && (!users || users.length === 0) && <tr><td colSpan={5} className="p-20 text-center text-[10px] text-white/30 font-black uppercase tracking-[0.3em]">Nenhum operador encontrado no sistema</td></tr>}
            </tbody>
          </table>
        </div>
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
    { tipo: "diaria", label: "Faturamento Diário" },
    { tipo: "semanal", label: "Faturamento Semanal" },
    { tipo: "mensal", label: "Faturamento Mensal" },
    { tipo: "cac", label: "Custo de Aquisição (CAC)" },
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {goalTypes.map((gt) => {
          const goal = goals?.find((g) => g.tipo === gt.tipo);
          const isEditing = editingGoal === gt.tipo;

          return (
            <div key={gt.tipo} className="glass-panel rounded-2xl p-6 relative overflow-hidden group">
              <div className="flex items-center justify-between mb-4 relative z-10">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{gt.label}</span>
                {goal && !isEditing && (
                  <button onClick={() => deleteGoal.mutate(goal.id)} className="text-muted-foreground/40 hover:text-primary transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              
              <div className="relative z-10">
                {isEditing ? (
                  <div className="space-y-3">
                    <input type="number" placeholder="Valor (R$)" value={goalValue} onChange={(e) => setGoalValue(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                    <div className="flex gap-2">
                      <button onClick={() => upsertGoal.mutate(gt.tipo)} className="flex-1 py-2 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest rounded-lg transition-transform active:scale-95">Salvar</button>
                      <button onClick={() => setEditingGoal(null)} className="flex-1 py-2 bg-accent text-accent-foreground text-[10px] font-black uppercase tracking-widest rounded-lg">Voltar</button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="text-xl font-black text-foreground tabular-nums tracking-tighter group-hover:text-primary transition-colors duration-500">
                      {goal ? formatCurrency(Number(goal.valor)) : "Não definida"}
                    </div>
                    <button onClick={() => { setGoalValue(goal ? String(goal.valor) : ""); setEditingGoal(gt.tipo); }}
                      className="mt-3 text-[10px] font-black text-primary uppercase tracking-[0.2em] hover:opacity-80 transition-all flex items-center gap-1">
                      {goal ? "Reajustar Parâmetro" : "Configurar Meta"}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
              
              {/* Decorative Corner Glow */}
              <div className="absolute -bottom-6 -right-6 w-12 h-12 bg-primary/5 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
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
    <div className="glass-panel rounded-2xl p-6 space-y-4 max-w-md">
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
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  });

  const toggleTheme = (t: "dark" | "light") => {
    setTheme(t);
    if (t === "dark") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
    toast.success(`Tema ${t === "dark" ? "escuro" : "claro"} ativado!`);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 space-y-4 max-w-md">
      <h3 className="text-sm font-bold text-foreground uppercase tracking-widest">Aparência do Gerencial</h3>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider leading-relaxed">Personalize o ambiente de trabalho conforme sua preferência corporativa.</p>
      <div className="flex gap-3 pt-2">
        {(["dark", "light"] as const).map((t) => (
          <button key={t} onClick={() => toggleTheme(t)}
            onMouseEnter={() => playSound('hover')}
            className={`flex-1 p-5 rounded-2xl border text-[10px] font-black uppercase tracking-[0.2em] transition-all capitalize shadow-sm ${theme === t ? "border-primary bg-primary/10 text-primary shadow-[0_0_20px_rgba(220,38,38,0.1)]" : "border-border bg-accent/30 text-muted-foreground hover:text-foreground hover:border-border/80"}`}>
            {t === "dark" ? "🌙 Noite" : "☀️ Dia"}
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
    <div className="glass-panel rounded-2xl p-6 space-y-4 max-w-lg">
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
