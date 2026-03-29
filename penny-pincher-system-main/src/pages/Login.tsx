import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, Shield, Scissors } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import heroImg from "@/assets/barbershop-hero.jpg";
import logo from "@/assets/barberboss-logo.png";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"admin" | "cliente">("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Preencha todos os campos");
      return;
    }
    try {
      await login(email, password, role);
      if (role === "admin") {
        navigate("/dashboard");
      } else {
        navigate("/cliente");
      }
    } catch {
      toast.error("Erro ao acessar. Tente novamente.");
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left - Hero Image (hidden on mobile) */}
      <div className="hidden md:flex md:w-[40%] lg:w-[45%] relative overflow-hidden">
        <img
          src={heroImg}
          alt="Interior de barbearia premium"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/80" />
        <div className="relative z-10 flex flex-col justify-between p-10 lg:p-14 w-full">
          <div className="flex items-center gap-3">
            <img src={logo} alt="BarberBoss" className="w-11 h-11" />
            <span className="font-display text-2xl font-bold text-white tracking-tight">BarberBoss</span>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="space-y-5"
          >
            <h1 className="font-display text-3xl lg:text-4xl xl:text-5xl font-bold text-white leading-tight">
              Gerencie sua barbearia com
              <span className="gold-text"> controle total</span>.
            </h1>
            <p className="text-white/60 text-base lg:text-lg max-w-md leading-relaxed">
              Agendamentos, clientes e faturamento em um só lugar.
            </p>
            <div className="flex items-center gap-6 pt-2">
              {["Agenda inteligente", "Gestão de equipe", "Relatórios"].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="text-white/50 text-sm">{item}</span>
                </div>
              ))}
            </div>
          </motion.div>
          <div />
        </div>
      </div>

      {/* Right - Form */}
      <div className="w-full md:w-[60%] lg:w-[55%] flex items-center justify-center px-6 py-10 sm:px-10 md:px-16 lg:px-24">
        <motion.div
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[420px]"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 md:hidden">
            <img src={logo} alt="BarberBoss" className="w-10 h-10" />
            <span className="font-display text-xl font-bold gold-text">BarberBoss</span>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
                <Scissors size={20} className="text-primary-foreground" />
              </div>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-1.5">
              Acesse sua conta
            </h2>
            <p className="text-muted-foreground text-sm">
              Bem-vindo de volta ao BarberBoss
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role toggle */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Entrar como</label>
              <div className="flex bg-secondary rounded-xl p-1">
                {([
                  { key: "admin" as const, label: "Administrador" },
                  { key: "cliente" as const, label: "Cliente" },
                ]).map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setRole(r.key)}
                    className={`flex-1 py-2.5 rounded-[10px] text-sm font-medium transition-all duration-200 ${
                      role === r.key
                        ? "gold-gradient text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground placeholder:text-muted-foreground text-sm"
                  placeholder="seu@email.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-foreground">Senha</label>
                <button type="button" className="text-xs text-primary hover:underline font-medium">
                  Esqueci minha senha
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-12 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground placeholder:text-muted-foreground text-sm"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl gold-gradient text-primary-foreground font-semibold text-base hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg mt-2 disabled:opacity-50"
            >
              {isLoading ? "Entrando..." : "Acessar conta"}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-muted-foreground text-xs pt-1">
              <Shield size={14} />
              <span>Seus dados estão protegidos</span>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
