import * as React from "react";
import {
  LayoutDashboard, Target, DollarSign, Users, Phone, Handshake, UsersRound, Settings, TrendingUp, Bell, LogOut, ChevronLeft, ChevronRight, Menu, X
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import arcanjoLogo from "@/assets/arcanjos-logo.png";
import { playSound } from "@/utils/sounds";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-mobile";

const allItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard, roles: ["admin"] },
  { title: "Metas", url: "/metas", icon: Target, roles: ["admin"] },
  { title: "Financeiro", url: "/faturamento", icon: DollarSign, roles: ["admin"] },
  { title: "Clientes", url: "/clientes", icon: Users, roles: ["admin", "closer"] },
  { title: "Leads", url: "/leads", icon: Phone, roles: ["admin", "sdr"] },
  { title: "Closers", url: "/closers", icon: Handshake, roles: ["admin", "closer"] },
  { title: "Equipe", url: "/equipe", icon: UsersRound, roles: ["admin"] },
  { title: "BI", url: "/metricas", icon: TrendingUp, roles: ["admin"] },
];

export function AppSidebar() {
  const { role, user, signOut } = useAuth();
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const location = useLocation();
  const isMobile = useIsMobile();
  
  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
      return data;
    },
    enabled: !!user,
  });

  const visibleItems = allItems.filter((i) => !role || i.roles.includes(role));
  
  const initials = profile?.nome
    ? profile.nome.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || "??";

  const closeMobile = () => setIsMobileOpen(false);

  return (
    <>
      {/* Mobile Toggle Button */}
      {isMobile && (
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="fixed top-4 right-4 z-[60] p-3 bg-background/80 backdrop-blur-lg border border-border rounded-2xl text-primary shadow-2xl active:scale-95 transition-transform"
        >
          {isMobileOpen ? <X size={20} strokeWidth={2.5} /> : <Menu size={20} strokeWidth={2.5} />}
        </button>
      )}

      {/* Sidebar Container */}
      <motion.aside 
        initial={false}
        animate={{ 
          width: isMobile ? (isMobileOpen ? "100%" : 0) : (isCollapsed ? 80 : 280),
          x: isMobile && !isMobileOpen ? -320 : 0
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className={`
          h-screen bg-background/40 backdrop-blur-3xl border-r border-border flex flex-col z-50 
          ${isMobile ? 'fixed inset-0 shadow-none' : 'relative group/sidebar shadow-[20px_0_50px_rgba(0,0,0,0.2)]'}
        `}
      >
        {/* Toggle Button (Desktop) */}
        {!isMobile && (
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute -right-3 top-20 h-6 w-6 bg-background border border-border rounded-full flex items-center justify-center text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover/sidebar:opacity-100 z-50 shadow-xl"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}

        {/* Logo Section */}
        <div className={`p-8 mb-4 ${isMobile ? 'flex justify-center' : ''}`}>
          <Link to="/" className="flex items-center gap-3 group/logo" onClick={closeMobile}>
            <div className="h-10 w-10 bg-primary/20 rounded-2xl border border-primary/30 flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.2)] group-hover/logo:scale-110 transition-transform duration-500">
              <img src={arcanjoLogo} alt="Arcanjos" className="h-6 w-6 dark:invert" />
            </div>
            <AnimatePresence>
              {(!isCollapsed || isMobile) && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex flex-col overflow-hidden"
                >
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] leading-none text-nowrap">
                    Arcanjos
                  </span>
                  <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-[0.4em] mt-1 opacity-50 text-nowrap">
                    Command
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto no-scrollbar">
          {visibleItems.map((item) => (
            <NavLink
              key={item.title}
              to={item.url}
              end={item.url === "/"}
              onMouseEnter={() => playSound('hover')}
              onClick={() => { playSound('click'); closeMobile(); }}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 relative group
                ${location.pathname === item.url ? 'text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent/30'}
                ${isMobile ? 'justify-center sm:justify-start text-sm' : ''}
              `}
            >
              <item.icon className={`h-4 w-4 shrink-0 ${location.pathname === item.url ? 'text-primary' : ''}`} strokeWidth={2.5} />
              {(!isCollapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="truncate"
                >
                  {item.title}
                </motion.span>
              )}
              {location.pathname === item.url && !isMobile && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 w-1 h-6 bg-primary rounded-r-full shadow-[0_0_10px_rgba(220,38,38,0.8)]"
                />
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer / Profile Section */}
        <div className={`p-4 border-t border-border bg-accent/10 backdrop-blur-md ${isMobile ? 'flex justify-center' : ''}`}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 w-full p-2 rounded-2xl hover:bg-accent/40 transition-all group/profile">
                <Avatar className="h-10 w-10 rounded-xl border-2 border-primary/30 shadow-[0_0_15px_rgba(220,38,38,0.1)] group-hover/profile:border-primary/60 transition-colors mx-auto sm:mx-0">
                  <AvatarImage src={profile?.avatar_url || ""} />
                  <AvatarFallback className="bg-primary/10 text-primary font-black text-xs uppercase">{initials}</AvatarFallback>
                </Avatar>
                {(!isCollapsed || isMobile) && (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-start truncate overflow-hidden text-left"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest text-foreground truncate w-full">
                      {profile?.nome || user?.email?.split('@')[0]}
                    </span>
                    <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-primary truncate">
                      {role || "Membro"}
                    </span>
                  </motion.div>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align={isCollapsed && !isMobile ? "center" : "end"} 
              side={isMobile ? "top" : "right"} 
              className="w-64 glass-panel border-border p-2 rounded-2xl mb-4 ml-2"
            >
              <DropdownMenuLabel className="text-[9px] uppercase tracking-widest font-black opacity-50 p-3">Opções de Comando</DropdownMenuLabel>
              <DropdownMenuItem asChild className="rounded-xl focus:bg-primary/10 focus:text-primary transition-all cursor-pointer p-3">
                <Link to="/configuracoes" className="flex items-center gap-2" onClick={closeMobile}>
                  <Settings className="h-4 w-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Configurações</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => { signOut(); closeMobile(); }}
                className="rounded-xl focus:bg-destructive/10 focus:text-destructive transition-all cursor-pointer p-3"
              >
                <div className="flex items-center gap-2">
                  <LogOut className="h-4 w-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Encerrar Sessão</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </motion.aside>
      
      {/* Mobile Backdrop */}
      {isMobile && isMobileOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 sm:hidden"
        />
      )}
    </>
  );
}
