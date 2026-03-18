import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Metas from "./pages/Metas.tsx";
import Faturamento from "./pages/Faturamento.tsx";
import Clientes from "./pages/Clientes.tsx";
import Leads from "./pages/Leads.tsx";
import Closers from "./pages/Closers.tsx";
import Equipe from "./pages/Equipe.tsx";
import Metricas from "./pages/Metricas.tsx";
import Configuracoes from "./pages/Configuracoes.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/metas" element={<Metas />} />
          <Route path="/faturamento" element={<Faturamento />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/closers" element={<Closers />} />
          <Route path="/equipe" element={<Equipe />} />
          <Route path="/metricas" element={<Metricas />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
