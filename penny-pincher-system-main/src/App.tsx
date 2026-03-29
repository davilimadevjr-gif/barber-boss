import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { BarbershopProvider } from "@/contexts/BarbershopContext";
import RequireAuth from "@/components/auth/RequireAuth";
import Login from "./pages/Login";
import DashboardLayout from "./components/DashboardLayout";
import DashboardHome from "./pages/DashboardHome";
import Equipe from "./pages/Equipe";
import Servicos from "./pages/Servicos";
import Agenda from "./pages/Agenda";
import Clientes from "./pages/Clientes";
import Financeiro from "./pages/Financeiro";
import Relatorios from "./pages/Relatorios";
import Configuracoes from "./pages/Configuracoes";
import Produtos from "./pages/Produtos";
import Pedidos from "./pages/Pedidos";
import Onboarding from "./pages/Onboarding";
import ClienteApp from "./pages/ClienteApp";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <BarbershopProvider>
        <CartProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/onboarding" element={<Onboarding />} />
                <Route
                  path="/cliente"
                  element={
                    <RequireAuth role="cliente">
                      <ClienteApp />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <RequireAuth role="admin">
                      <DashboardLayout />
                    </RequireAuth>
                  }
                >
                  <Route index element={<DashboardHome />} />
                  <Route path="equipe" element={<Equipe />} />
                  <Route path="servicos" element={<Servicos />} />
                  <Route path="agenda" element={<Agenda />} />
                  <Route path="clientes" element={<Clientes />} />
                  <Route path="financeiro" element={<Financeiro />} />
                  <Route path="produtos" element={<Produtos />} />
                  <Route path="pedidos" element={<Pedidos />} />
                  <Route path="relatorios" element={<Relatorios />} />
                  <Route path="configuracoes" element={<Configuracoes />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </CartProvider>
      </BarbershopProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
