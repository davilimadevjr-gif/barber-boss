import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, Shield, Scissors, User, Phone, CalendarDays, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { resetPassword } from "@/services/authService";
import { toast } from "sonner";
import heroImg from "@/assets/barbershop-hero.jpg";
import logo from "@/assets/barberboss-logo.png";

type ViewMode = "login" | "register" | "forgot";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"admin" | "cliente">("admin");
  const [view, setView] = useState<ViewMode>("login");

  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regBirthday, setRegBirthday] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [regBarbershopCode, setRegBarbershopCode] = useState("");

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login, register, isLoading } = useAuth();

  // Format phone input (XX) XXXXX-XXXX
  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Preencha todos os campos");
      return;
    }
    try {
      setIsSubmitting(true);
      await login(email, password, role);
      toast.success("Login realizado com sucesso!");
      navigate(role === "admin" ? "/dashboard" : "/cliente");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao acessar";
      if (message.includes("Invalid login")) {
        toast.error("E-mail ou senha incorretos");
      } else {
        toast.error(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!regName || !regEmail || !regPassword) {
      toast.error("Preencha os campos obrigatórios");
      return;
    }
    if (role === "cliente" && !regBarbershopCode.trim()) {
      toast.error("Informe o código da barbearia");
      return;
    }
    if (regPassword.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres");
      return;
    }
    if (regPassword !== regConfirm) {
      toast.error("As senhas não coincidem");
      return;
    }

    try {
      setIsSubmitting(true);
      await register(regEmail, regPassword, regName, role, regPhone, regBirthday, role === "cliente" ? regBarbershopCode.trim() : undefined);
      toast.success("Conta criada com sucesso! 🎉");
      navigate(role === "admin" ? "/onboarding" : "/cliente");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao criar conta";
      if (message.includes("already registered")) {
        toast.error("Este e-mail já está cadastrado");
      } else {
        toast.error(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error("Informe seu e-mail");
      return;
    }
    try {
      setIsSubmitting(true);
      await resetPassword(forgotEmail);
      toast.success("E-mail de recuperação enviado! Verifique sua caixa de entrada.");
      setView("login");
    } catch {
      toast.error("Erro ao enviar e-mail de recuperação");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full pl-11 pr-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground placeholder:text-muted-foreground text-sm";

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left - Hero Image */}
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

      {/* Right - Forms */}
      <div className="w-full md:w-[60%] lg:w-[55%] flex items-center justify-center px-6 py-10 sm:px-10 md:px-16 lg:px-24 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-[420px]"
          >
            {/* Mobile logo */}
            <div className="flex items-center gap-3 mb-10 md:hidden">
              <img src={logo} alt="BarberBoss" className="w-10 h-10" />
              <span className="font-display text-xl font-bold gold-text">BarberBoss</span>
            </div>

            {/* ====== LOGIN VIEW ====== */}
            {view === "login" && (
              <>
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

                <form onSubmit={handleLogin} className="space-y-5">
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
                        className={inputClass}
                        placeholder="seu@email.com"
                        id="login-email"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-foreground">Senha</label>
                      <button
                        type="button"
                        onClick={() => setView("forgot")}
                        className="text-xs text-primary hover:underline font-medium"
                      >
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
                        id="login-password"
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
                    disabled={isSubmitting || isLoading}
                    className="w-full py-3.5 rounded-xl gold-gradient text-primary-foreground font-semibold text-base hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg mt-2 disabled:opacity-50"
                    id="login-submit"
                  >
                    {isSubmitting ? "Entrando..." : "Acessar conta"}
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-muted-foreground text-xs pt-1">
                    <Shield size={14} />
                    <span>Seus dados estão protegidos</span>
                  </div>

                  {/* Link to register */}
                  <div className="text-center pt-2">
                    <span className="text-sm text-muted-foreground">Ainda não tem conta? </span>
                    <button
                      type="button"
                      onClick={() => setView("register")}
                      className="text-sm text-primary font-semibold hover:underline"
                    >
                      Criar conta grátis
                    </button>
                  </div>
                </form>
              </>
            )}

            {/* ====== REGISTER VIEW ====== */}
            {view === "register" && (
              <>
                <div className="mb-6">
                  <button
                    type="button"
                    onClick={() => setView("login")}
                    className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                  >
                    <ArrowLeft size={16} />
                    Voltar ao login
                  </button>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
                      <User size={20} className="text-primary-foreground" />
                    </div>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-1.5">
                    Crie sua conta
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    {role === "admin"
                      ? "Comece a gerenciar sua barbearia hoje"
                      : "Agende seus cortes com facilidade"}
                  </p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                  {/* Role toggle */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Tipo de conta</label>
                    <div className="flex bg-secondary rounded-xl p-1">
                      {([
                        { key: "admin" as const, label: "Dono de Barbearia" },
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

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Nome completo <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className={inputClass}
                        placeholder="Seu nome completo"
                        id="register-name"
                        required
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      E-mail <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <input
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className={inputClass}
                        placeholder="seu@email.com"
                        id="register-email"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone + Birthday row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">Telefone</label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                        <input
                          type="tel"
                          value={regPhone}
                          onChange={(e) => setRegPhone(formatPhone(e.target.value))}
                          className={inputClass}
                          placeholder="(11) 99999-9999"
                          id="register-phone"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">
                        Aniversário {role === "cliente" && <span className="text-xs text-primary">🎂</span>}
                      </label>
                      <div className="relative">
                        <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                        <input
                          type="date"
                          value={regBirthday}
                          onChange={(e) => setRegBirthday(e.target.value)}
                          className={inputClass}
                          id="register-birthday"
                        />
                      </div>
                    </div>
                  </div>

                  {role === "cliente" && (
                    <p className="text-xs text-muted-foreground bg-primary/5 rounded-lg px-3 py-2 border border-primary/10">
                      🎉 Informe seu aniversário e receba uma surpresa especial no seu dia!
                    </p>
                  )}

                  {/* Barbershop code - only for clients */}
                  {role === "cliente" && (
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">
                        Código da Barbearia <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-base">✂️</span>
                        <input
                          type="text"
                          value={regBarbershopCode}
                          onChange={(e) => setRegBarbershopCode(e.target.value)}
                          className={inputClass}
                          placeholder="Ex: barbeiro-joao"
                          id="register-barbershop-code"
                          required
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Peça o código ao seu barbeiro para se vincular à barbearia dele.
                      </p>
                    </div>
                  )}

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Senha <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full pl-11 pr-12 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground placeholder:text-muted-foreground text-sm"
                        placeholder="Mínimo 6 caracteres"
                        id="register-password"
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Confirmar senha <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <input
                        type="password"
                        value={regConfirm}
                        onChange={(e) => setRegConfirm(e.target.value)}
                        className={inputClass}
                        placeholder="Repita a senha"
                        id="register-confirm"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl gold-gradient text-primary-foreground font-semibold text-base hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg mt-1 disabled:opacity-50"
                    id="register-submit"
                  >
                    {isSubmitting ? "Criando conta..." : role === "admin" ? "Criar conta de administrador" : "Criar minha conta"}
                  </button>

                  <div className="text-center pt-1">
                    <span className="text-sm text-muted-foreground">Já tem conta? </span>
                    <button
                      type="button"
                      onClick={() => setView("login")}
                      className="text-sm text-primary font-semibold hover:underline"
                    >
                      Fazer login
                    </button>
                  </div>
                </form>
              </>
            )}

            {/* ====== FORGOT PASSWORD VIEW ====== */}
            {view === "forgot" && (
              <>
                <div className="mb-8">
                  <button
                    type="button"
                    onClick={() => setView("login")}
                    className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                  >
                    <ArrowLeft size={16} />
                    Voltar ao login
                  </button>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-1.5">
                    Recuperar senha
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Informe seu e-mail e enviaremos um link de recuperação
                  </p>
                </div>

                <form onSubmit={handleForgotPassword} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">E-mail</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <input
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className={inputClass}
                        placeholder="seu@email.com"
                        id="forgot-email"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl gold-gradient text-primary-foreground font-semibold text-base hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
                    id="forgot-submit"
                  >
                    {isSubmitting ? "Enviando..." : "Enviar link de recuperação"}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Login;
