import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Star, Clock, Scissors, Calendar, ChevronRight, Phone, LogOut, AlertTriangle, Instagram, Globe, Mail } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useBarbershop } from "@/contexts/BarbershopContext";
import { useAsync } from "@/hooks/useAsync";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { getUpcomingAppointments, updateAppointmentStatus } from "@/services/appointmentService";
import type { Service, Appointment } from "@/types";
import logo from "@/assets/barberboss-logo.png";

interface HomeScreenProps {
  services: Service[];
  onBook: () => void;
}



const HomeScreen = ({ services, onBook }: HomeScreenProps) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { settings, isLoading: settingsLoading } = useBarbershop();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  const { data: upcomingApts, refetch: refetchApts } = useAsync(() => getUpcomingAppointments(user?.id || ""));
  const appointments = upcomingApts || [];
  const [cancelDialogId, setCancelDialogId] = useState<string | null>(null);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const photos = settings?.photos || [];
  const hasPhotos = photos.length > 0;
  const showControls = photos.length > 1;
  const slogan = settings?.slogan || '';

  const nextSlide = useCallback(() => {
    if (!showControls) return;
    setCurrentSlide((prev) => (prev + 1) % photos.length);
  }, [photos.length, showControls]);

  useEffect(() => {
    if (!showControls || isPaused) return;
    const interval = setInterval(nextSlide, 4000);
    return () => clearInterval(interval);
  }, [showControls, isPaused, nextSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50 && showControls) {
      if (diff > 0) {
        setCurrentSlide((prev) => (prev + 1) % photos.length);
      } else {
        setCurrentSlide((prev) => (prev - 1 + photos.length) % photos.length);
      }
    }
    resumeTimer.current = setTimeout(() => setIsPaused(false), 6000);
  };

  const handleLogout = async () => {
    await logout();
    toast.success("Você saiu da conta");
    navigate("/");
  };

  const handleWhatsApp = () => {
    const number = (settings?.whatsapp || settings?.phone || '').replace(/\D/g, '');
    if (number) window.open(`https://wa.me/55${number}`, '_blank');
  };

  const handleInstagram = () => {
    const ig = settings?.instagram || '';
    if (ig) {
      const username = ig.replace('@', '');
      window.open(`https://instagram.com/${username}`, '_blank');
    }
  };

  const handleWebsite = () => {
    const site = settings?.website || '';
    if (site) {
      const url = site.startsWith('http') ? site : `https://${site}`;
      window.open(url, '_blank');
    }
  };

  const handleEmail = () => {
    const email = settings?.email || '';
    if (email) window.open(`mailto:${email}`);
  };

  const handleCancelAppointment = async (id: string) => {
    try {
      await updateAppointmentStatus(id, "cancelled");
      refetchApts();
      toast.success("Agendamento cancelado com sucesso");
    } catch {
      toast.error("Erro ao cancelar agendamento");
    } finally {
      setCancelDialogId(null);
    }
  };

  const upcomingAppointments = appointments;

  const isOpen = settings?.isOpen ?? true;

  if (settingsLoading) {
    return <LoadingSpinner fullPage text="Carregando..." />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-5 pb-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-6">
        <div>
          <p className="text-sm text-muted-foreground">Olá, {user?.name?.split(' ')[0] || 'Carlos'}</p>
          <h1 className="font-display text-2xl font-bold">{settings?.name || 'Barbearia Premium'}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleLogout}
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-destructive/10 transition-colors"
            title="Sair da conta"
          >
            <LogOut size={18} className="text-muted-foreground" />
          </button>
          <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-primary-foreground font-bold text-sm">
            {user?.initials || 'CS'}
          </div>
        </div>
      </div>

      {/* Banner Carousel */}
      <div className="px-4">
        <div
          className="relative w-full rounded-2xl overflow-hidden"
          style={{ height: "clamp(180px, 30vw, 240px)" }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {hasPhotos ? (
            <>
              {photos.map((photo, i) => (
                <div
                  key={i}
                  className="absolute inset-0 transition-opacity duration-700 ease-in-out"
                  style={{ opacity: i === currentSlide ? 1 : 0 }}
                >
                  <img
                    src={photo}
                    alt={`Barbearia foto ${i + 1}`}
                    className="w-full h-full object-cover object-center"
                    loading={i === 0 ? "eager" : "lazy"}
                  />
                </div>
              ))}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: "linear-gradient(to top, rgba(0,0,0,0.70) 0%, rgba(0,0,0,0.15) 50%, transparent 100%)",
                }}
              />
              {slogan && (
                <p
                  className="absolute left-0 right-0 text-center pointer-events-none px-4"
                  style={{
                    bottom: "40px",
                    fontSize: "clamp(12px, 3.2vw, 16px)",
                    fontWeight: 700,
                    letterSpacing: "0.10em",
                    textTransform: "uppercase",
                    color: "white",
                  }}
                >
                  {slogan}
                </p>
              )}
              {showControls && (
                <div className="absolute left-0 right-0 flex items-center justify-center gap-2" style={{ bottom: "12px" }}>
                  {photos.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentSlide(i)}
                      className="transition-all duration-300 inline-btn"
                      style={{
                        width: i === currentSlide ? "14px" : "5px",
                        height: "5px",
                        borderRadius: i === currentSlide ? "3px" : "50%",
                        backgroundColor: i === currentSlide ? "hsl(var(--gold))" : "rgba(255,255,255,0.4)",
                        minWidth: "5px",
                        minHeight: "5px",
                        padding: 0,
                        border: "none",
                      }}
                      aria-label={`Slide ${i + 1}`}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div
              className="w-full h-full"
              style={{ background: "linear-gradient(135deg, hsl(var(--gold-dark)), hsl(var(--gold)))" }}
            />
          )}
        </div>
      </div>

      {/* Shop Info Card */}
      <div className="px-4 -mt-2">
        <div className="glass-card p-4 relative">
          <div className="flex items-start gap-3">
            <div
              className="flex items-center justify-center shrink-0"
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                border: "2px solid hsl(var(--border))",
                overflow: "hidden",
                marginTop: "-28px",
                boxShadow: "0 3px 10px rgba(0,0,0,0.12)",
              }}
            >
              <div className="w-full h-full gold-gradient flex items-center justify-center">
                <img 
                  src={settings?.logo || logo} 
                  alt="Logo" 
                  className={settings?.logo ? "w-full h-full object-cover" : "w-9 h-9 object-contain"} 
                />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-display text-base font-bold truncate">{settings?.name || 'Barbearia Premium'}</h2>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin size={12} className="shrink-0" />
                <span className="truncate">{settings?.address || 'R. Augusta, 1234 - SP'}</span>
              </div>
            </div>
          </div>

          {/* Info row: rating, hours, status */}
          <div className="flex items-center gap-3 mt-3 text-xs">
            <div className="flex items-center gap-1">
              <Star size={12} className="text-primary fill-primary" />
              <span className="font-medium">4.8</span>
              <span className="text-muted-foreground">(523)</span>
            </div>
            <span className="text-muted-foreground">·</span>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock size={12} />
              <span>{settings?.openTime || '08:00'} - {settings?.closeTime || '20:00'}</span>
            </div>
            <span className="text-muted-foreground">·</span>
            <span className={`font-medium ${isOpen ? "text-success" : "text-destructive"}`}>
              {isOpen ? "Aberto" : "Fechado"}
            </span>
          </div>

          {/* Contact icons row */}
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
            {settings?.whatsapp && (
              <button
                onClick={handleWhatsApp}
                className="w-9 h-9 rounded-full bg-success/10 flex items-center justify-center hover:bg-success/20 transition-colors"
                title="WhatsApp"
              >
                <Phone size={16} className="text-success" />
              </button>
            )}
            {settings?.instagram && (
              <button
                onClick={handleInstagram}
                className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                title="Instagram"
              >
                <Instagram size={16} className="text-primary" />
              </button>
            )}
            {settings?.email && (
              <button
                onClick={handleEmail}
                className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                title="E-mail"
              >
                <Mail size={16} className="text-primary" />
              </button>
            )}
            {settings?.showWebsite && settings?.website && (
              <button
                onClick={handleWebsite}
                className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                title="Website"
              >
                <Globe size={16} className="text-primary" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Primary CTA */}
      <div className="px-4">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onBook}
          className="w-full rounded-2xl gold-gradient text-primary-foreground font-semibold flex items-center justify-center gap-3 shadow-lg hover:opacity-95 transition-opacity"
          style={{ minHeight: "56px", fontSize: "clamp(15px, 4vw, 17px)" }}
        >
          <Calendar size={22} />
          Agendar Horário
        </motion.button>
      </div>

      {/* Upcoming appointments */}
      {upcomingAppointments.length > 0 && (
        <div className="px-4 space-y-3">
          <h3 className="font-display text-base font-semibold">Próximos Agendamentos</h3>
          {upcomingAppointments.map((apt) => (
            <motion.div
              key={apt.id}
              layout
              className="glass-card p-4 space-y-3 border-l-4"
              style={{ borderLeftColor: "hsl(var(--gold))" }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Scissors size={18} className="text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{apt.serviceName}</p>
                    <p className="text-xs text-muted-foreground">com {apt.barberName}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-primary whitespace-nowrap">
                  R$ {apt.value}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{new Date(apt.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} />
                    <span>{apt.time} · {apt.duration}min</span>
                  </div>
                </div>
                <button
                  onClick={() => setCancelDialogId(apt.id)}
                  className="text-xs text-destructive font-medium hover:underline inline-btn"
                  style={{ minHeight: "auto", minWidth: "auto" }}
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Popular services */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-base font-semibold">Serviços Populares</h3>
          <button
            onClick={onBook}
            className="text-xs text-primary font-medium hover:underline inline-btn"
            style={{ minHeight: "auto", minWidth: "auto" }}
          >
            Ver todos
          </button>
        </div>
        <div className="space-y-2">
          {services
            .filter((s) => s.popular)
            .slice(0, 4)
            .map((service) => (
              <motion.div
                key={service.id}
                whileTap={{ scale: 0.98 }}
                onClick={onBook}
                className="glass-card p-3.5 flex items-center justify-between cursor-pointer hover:border-primary/30 transition-all active:bg-secondary/50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Scissors size={16} className="text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{service.name}</p>
                    <p className="text-xs text-muted-foreground">{service.duration} min</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-semibold text-primary">R$ {service.price}</span>
                  <ChevronRight size={16} className="text-muted-foreground" />
                </div>
              </motion.div>
            ))}
        </div>
      </div>

      {/* Cancel Confirmation Dialog */}
      <AnimatePresence>
        {cancelDialogId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 px-4 pb-4"
            onClick={() => setCancelDialogId(null)}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-card rounded-2xl p-6 space-y-4 shadow-xl safe-area-bottom"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle size={20} className="text-destructive" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base">Cancelar agendamento?</h3>
                  <p className="text-xs text-muted-foreground">Essa ação não pode ser desfeita</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setCancelDialogId(null)}
                  className="flex-1 py-3 rounded-xl bg-secondary text-foreground font-medium text-sm hover:bg-secondary/80 transition-colors"
                >
                  Manter
                </button>
                <button
                  onClick={() => handleCancelAppointment(cancelDialogId)}
                  className="flex-1 py-3 rounded-xl bg-destructive text-destructive-foreground font-medium text-sm hover:bg-destructive/90 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HomeScreen;
