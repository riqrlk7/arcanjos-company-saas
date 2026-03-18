import { AppSidebar } from "@/components/AppSidebar";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="h-screen w-full flex overflow-hidden bg-animated-mesh text-foreground">
      <AppSidebar />
      
      <main className="flex-1 overflow-auto p-8 no-scrollbar relative">
        <div className="max-w-[1500px] mx-auto pb-12">{children}</div>
      </main>
    </div>
  );
}
