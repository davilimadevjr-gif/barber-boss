import { useState } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, Scissors, Calendar, UserCheck, DollarSign,
  BarChart3, Settings, LogOut, Menu, X, Brain, Bell, Package, ShoppingBag
} from "lucide-react";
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

  const isActive = (path: string) =>
    location.pathname === path ||
    (path !== "/dashboard" && location.pathname.startsWith(path));

  const handleLogout = async () => {
    await logout();
    toast.success("Você saiu da conta");
    navigate("/");
  };

  return (
    <div className="min-h-screen flex bg-background overflow-x-hidden">
      <aside
        aria-label="Menu de navegação"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
            <img src={logo} alt="BarberBoss" className="w-8 h-8" />
            <span className="font-display text-xl font-bold gold-text">BarberBoss</span>
            <button onClick={() => setSidebarOpen(false)} aria-label="Fechar menu" className="ml-auto lg:hidden text-sidebar-foreground">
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

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={isActive(item.path) ? "sidebar-link-active" : "sidebar-link"}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full gold-gradient flex items-center justify-center text-white font-bold text-sm">
                {user?.initials || 'JM'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.name || 'João Mendes'}</p>
                <p className="text-xs text-muted-foreground truncate">{settings?.name || 'Barbearia Premium'}</p>
              </div>
              <button onClick={handleLogout} aria-label="Sair da conta" className="text-muted-foreground hover:text-destructive transition-colors">
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-foreground/20 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="flex-1 lg:ml-64 min-w-0">
        <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md border-b border-border px-4 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(true)} aria-label="Abrir menu" className="lg:hidden text-foreground p-1">
                <Menu size={22} />
              </button>
              <img src={logo} alt="BarberBoss" className="w-6 h-6 lg:hidden" />
              <h1 className="font-display text-lg lg:text-xl font-semibold truncate">
                {navItems.find(n => isActive(n.path))?.label || "Dashboard"}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button aria-label="Notificações" className="relative p-2 rounded-lg hover:bg-secondary transition-colors">
                <Bell size={20} className="text-muted-foreground" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
              </button>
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
