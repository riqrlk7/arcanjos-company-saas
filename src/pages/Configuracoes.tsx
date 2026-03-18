import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { Settings, User, Bell, Shield, Palette, UserPlus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMutation } from "@tanstack/react-query";

export default function Configuracoes() {
  const { role } = useAuth();
  const [showAddUser, setShowAddUser] = useState(false);
  const [userForm, setUserForm] = useState({ email: "", password: "", nome: "", role: "sdr" as string });
  const [msg, setMsg] = useState("");

  const createUser = useMutation({
    mutationFn: async () => {
      // Admin creates user via signUp - the trigger will create the profile
      const { data, error } = await supabase.auth.signUp({
        email: userForm.email,
        password: userForm.password,
        options: { data: { nome: userForm.nome } },
      });
      if (error) throw error;
      if (data.user) {
        // Add role - note: this requires admin RLS
        const { error: roleError } = await supabase.from("user_roles").insert({
          user_id: data.user.id,
          role: userForm.role as any,
        });
        if (roleError) throw roleError;
      }
    },
    onSuccess: () => {
      setMsg("Usuário criado com sucesso!");
      setUserForm({ email: "", password: "", nome: "", role: "sdr" });
      setShowAddUser(false);
    },
    onError: (e: any) => setMsg(e.message),
  });

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Configurações</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie sua conta e preferências</p>
        </div>

        {role === "admin" && (
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <UserPlus className="h-5 w-5 text-primary" strokeWidth={1.5} />
                <div>
                  <h3 className="text-sm font-medium text-foreground">Gerenciar Usuários</h3>
                  <p className="text-xs text-muted-foreground">Criar SDRs e Closers</p>
                </div>
              </div>
              <button onClick={() => setShowAddUser(!showAddUser)} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90">
                {showAddUser ? "Cancelar" : "Novo Usuário"}
              </button>
            </div>

            {showAddUser && (
              <div className="border-t border-border pt-4 space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <input placeholder="Nome" value={userForm.nome} onChange={(e) => setUserForm({ ...userForm, nome: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                  <input placeholder="Email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                  <input placeholder="Senha" type="password" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                  <select value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                    <option value="sdr">SDR</option>
                    <option value="closer">Closer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <button onClick={() => createUser.mutate()} disabled={!userForm.email || !userForm.password} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90 disabled:opacity-50">Criar Usuário</button>
              </div>
            )}

            {msg && <p className="text-sm text-positive mt-2">{msg}</p>}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: User, label: "Perfil", desc: "Nome, email e informações pessoais" },
            { icon: Bell, label: "Notificações", desc: "Preferências de alertas" },
            { icon: Shield, label: "Segurança", desc: "Senha e controle de acesso" },
            { icon: Palette, label: "Aparência", desc: "Tema e personalização" },
            { icon: Settings, label: "Integrações", desc: "Conectar ferramentas externas" },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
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
      </motion.div>
    </AppLayout>
  );
}
