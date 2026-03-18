import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index.tsx";
import Login from "./pages/Login.tsx";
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
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute allowedRoles={["admin"]}><Index /></ProtectedRoute>} />
            <Route path="/metas" element={<ProtectedRoute allowedRoles={["admin"]}><Metas /></ProtectedRoute>} />
            <Route path="/faturamento" element={<ProtectedRoute allowedRoles={["admin"]}><Faturamento /></ProtectedRoute>} />
            <Route path="/clientes" element={<ProtectedRoute allowedRoles={["admin", "closer"]}><Clientes /></ProtectedRoute>} />
            <Route path="/leads" element={<ProtectedRoute allowedRoles={["admin", "sdr"]}><Leads /></ProtectedRoute>} />
            <Route path="/closers" element={<ProtectedRoute allowedRoles={["admin", "closer"]}><Closers /></ProtectedRoute>} />
            <Route path="/equipe" element={<ProtectedRoute allowedRoles={["admin"]}><Equipe /></ProtectedRoute>} />
            <Route path="/metricas" element={<ProtectedRoute allowedRoles={["admin"]}><Metricas /></ProtectedRoute>} />
            <Route path="/configuracoes" element={<ProtectedRoute allowedRoles={["admin"]}><Configuracoes /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
