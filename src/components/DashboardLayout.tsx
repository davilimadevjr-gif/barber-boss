import { useState } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, Scissors, Calendar, UserCheck, DollarSign,
  BarChart3, Settings, LogOut, Menu, X, Brain, Bell, Package, ShoppingBag
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/contexts/AuthContext";
import { useBarbershop } from "@/contexts/BarbershopContext";
import { toast } from "sonner";
import logo from "@/assets/barberboss-logo.png";

const navItems = [
  { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/dashboard/equipe", icon: Users, label: "Equipe" },
  { path: "/dashboard/servicos", icon: Scissors, label: "Serviços" },
  { path: "/dashboard/agenda", icon: Calendar, label: "Agenda" },
  { path: "/dashboard/clientes", icon: UserCheck, label: "Clientes" },
  { path: "/dashboard/produtos", icon: Package, label: "Produtos" },
  { path: "/dashboard/pedidos", icon: ShoppingBag, label: "Pedidos" },
  { path: "/dashboard/financeiro", icon: DollarSign, label: "Financeiro" },
  { path: "/dashboard/relatorios", icon: BarChart3, label: "Relatórios" },
  { path: "/dashboard/configuracoes", icon: Settings, label: "Configurações" },
];

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { settings } = useBarbershop();

  const isActive = (path: string) => {
    if (path === "/dashboard" && location.pathname === "/dashboard") return true;
    if (path !== "/dashboard" && location.pathname.startsWith(path)) return true;
    return false;
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Saiu com sucesso");
      navigate("/login");
    } catch {
      toast.error("Erro ao sair");
    }
  };

  return (
    <div className="min-h-screen bg-secondary/30 flex">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-background border-r border-border shadow-2xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-border/50">
          <div className="flex items-center gap-3">
            <img src={settings?.logo || logo} alt="BarberBoss" className="w-8 h-8 rounded-md object-cover" />
            <span className="font-display font-black text-xl tracking-tight text-foreground truncate">
              {settings?.name || "BarberBoss"}
            </span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-muted-foreground">
            <X size={20} />
          </button>
        </div>

        <div className="mx-4 mt-4 p-3 rounded-lg bg-primary/10 border border-primary/20">
          <div className="flex items-center gap-2">
            <Brain size={16} className="text-primary" />
            <span className="text-sm font-medium text-primary">Boss AI</span>
            <span className="ml-auto text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">Ativo</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-200 group relative ${
                  active 
                    ? "bg-primary text-primary-foreground shadow-sm" 
                    : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                }`}
              >
                <item.icon size={18} className={active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground transition-colors"} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full gold-gradient flex items-center justify-center text-white font-bold text-sm">
              {user?.initials || 'JM'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{user?.name || 'Admin'}</p>
              <p className="text-xs text-muted-foreground truncate">{settings?.name || 'Premium'}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut size={18} />
            Sair do sistema
          </button>
        </div>
      </aside>

      <div className="flex-1 lg:ml-64 min-w-0">
        <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md border-b border-border px-4 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSidebarOpen(true)} 
                aria-label="Abrir menu" 
                className="lg:hidden flex items-center justify-center p-2.5 -ml-2 text-foreground relative z-50 rounded-lg active:bg-secondary/80 transition-colors"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                <Menu size={26} />
              </button>
              <img src={logo} alt="BarberBoss" className="w-6 h-6 lg:hidden ml-1" />
              <h1 className="font-display text-lg lg:text-xl font-semibold truncate">
                {navItems.find(n => isActive(n.path))?.label || "Dashboard"}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button aria-label="Notificações" className="relative p-2 rounded-lg hover:bg-secondary transition-colors">
                    <Bell size={20} className="text-muted-foreground" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0 mr-4 mt-2" align="end">
                  <div className="p-4 border-b">
                    <h3 className="font-semibold text-sm">Notificações</h3>
                  </div>
                  <div className="flex flex-col max-h-[300px] overflow-y-auto">
                    <div className="p-4 border-b hover:bg-secondary/50 transition-colors cursor-pointer">
                      <p className="text-sm font-medium">🎉 Bem-vindo(a) ao BarberBoss!</p>
                      <p className="text-xs text-muted-foreground mt-1">Sua conta já está conectada aos gráficos reais.</p>
                      <p className="text-[10px] text-muted-foreground mt-2">Agora mesmo</p>
                    </div>
                    <div className="p-4 hover:bg-secondary/50 transition-colors cursor-pointer">
                      <p className="text-sm font-medium">💳 Integração Stripe pendente</p>
                      <p className="text-xs text-muted-foreground mt-1">Prepare-se para o portal de assinaturas digitais.</p>
                      <p className="text-[10px] text-muted-foreground mt-2">Há 2 horas</p>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </header>

        <main className="p-3 sm:p-4 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
