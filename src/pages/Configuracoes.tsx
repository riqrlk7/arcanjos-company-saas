import { motion } from "framer-motion";
import { AppLayout } from "@/components/AppLayout";
import { Settings, User, Bell, Shield, Palette } from "lucide-react";

export default function Configuracoes() {
  const sections = [
    { icon: User, label: "Perfil", desc: "Nome, email e informações pessoais" },
    { icon: Bell, label: "Notificações", desc: "Preferências de alertas e avisos" },
    { icon: Shield, label: "Segurança", desc: "Senha, 2FA e controle de acesso" },
    { icon: Palette, label: "Aparência", desc: "Tema, idioma e personalização" },
    { icon: Settings, label: "Integrações", desc: "Conectar CRM, email e ferramentas" },
  ];

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Configurações</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie sua conta e preferências</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-xl p-5 shadow-card card-hover cursor-pointer"
            >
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
