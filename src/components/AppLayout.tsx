import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Bell, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user, role, signOut } = useAuth();
  const initials = user?.user_metadata?.nome
    ? user.user_metadata.nome.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || "??";

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between border-b border-border px-4 shrink-0">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />

            <div className="flex items-center gap-4">
              <button className="relative text-muted-foreground hover:text-foreground transition-colors">
                <Bell className="h-4 w-4" strokeWidth={1.5} />
                <span className="absolute -top-1 -right-1 h-2 w-2 bg-primary rounded-full" />
              </button>
              <div className="flex items-center gap-2 text-sm">
                <div className="h-7 w-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-medium text-primary">
                  {initials}
                </div>
                <span className="text-foreground text-sm hidden sm:block">{user?.user_metadata?.nome || user?.email}</span>
                {role && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider bg-primary/10 text-primary">
                    {role}
                  </span>
                )}
              </div>
              <button onClick={signOut} className="text-muted-foreground hover:text-foreground transition-colors" title="Sair">
                <LogOut className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-[1400px] mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
