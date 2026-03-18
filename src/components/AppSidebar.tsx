import {
  LayoutDashboard, Target, DollarSign, Users, Phone, Handshake, UsersRound, Settings, TrendingUp,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/contexts/AuthContext";
import arcanjoLogo from "@/assets/arcanjos-logo.png";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";

const allItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard, roles: ["admin"] },
  { title: "Metas", url: "/metas", icon: Target, roles: ["admin"] },
  { title: "Faturamento", url: "/faturamento", icon: DollarSign, roles: ["admin"] },
  { title: "Clientes", url: "/clientes", icon: Users, roles: ["admin", "closer"] },
  { title: "Leads (SDR)", url: "/leads", icon: Phone, roles: ["admin", "sdr"] },
  { title: "Vendas (Closers)", url: "/closers", icon: Handshake, roles: ["admin", "closer"] },
  { title: "Equipe", url: "/equipe", icon: UsersRound, roles: ["admin"] },
  { title: "Métricas", url: "/metricas", icon: TrendingUp, roles: ["admin"] },
];

const bottomItems = [
  { title: "Configurações", url: "/configuracoes", icon: Settings, roles: ["admin"] },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { role } = useAuth();

  const visibleItems = allItems.filter((i) => !role || i.roles.includes(role));
  const visibleBottom = bottomItems.filter((i) => !role || i.roles.includes(role));

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent className="flex flex-col justify-between h-full pt-4">
        <div>
          <div className="px-4 pb-6 pt-2">
            <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
              <div className="h-9 w-9 rounded-lg bg-card border border-border flex items-center justify-center glow-red shrink-0">
                <img src={arcanjoLogo} alt="Arcanjos" className="h-6 w-6 invert" />
              </div>
              {!collapsed && (
                <div>
                  <span className="text-sm font-bold text-foreground tracking-tight block">ARCANJOS</span>
                  <span className="text-[10px] text-muted-foreground tracking-widest uppercase">COMPANY</span>
                </div>
              )}
            </div>
          </div>

          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end={item.url === "/"}
                        className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                        activeClassName="bg-secondary text-foreground font-medium"
                      >
                        <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </div>

        <SidebarGroup className="pb-4">
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleBottom.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                      activeClassName="bg-secondary text-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
