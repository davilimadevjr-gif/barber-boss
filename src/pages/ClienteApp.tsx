import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useBarbershop } from "@/contexts/BarbershopContext";
import { AnimatePresence } from "framer-motion";
import { ArrowLeft, Home, ShoppingBag, ClipboardList, History } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import HomeScreen from "@/components/cliente/HomeScreen";
import ServicesScreen from "@/components/cliente/ServicesScreen";
import BarberScreen from "@/components/cliente/BarberScreen";
import DateTimeScreen from "@/components/cliente/DateTimeScreen";
import ConfirmScreen from "@/components/cliente/ConfirmScreen";
import StoreScreen from "@/components/cliente/StoreScreen";
import ProductDetailScreen from "@/components/cliente/ProductDetailScreen";
import CartScreen from "@/components/cliente/CartScreen";
import CheckoutScreen from "@/components/cliente/CheckoutScreen";
import OrdersScreen from "@/components/cliente/OrdersScreen";
import CutHistoryScreen from "@/components/cliente/CutHistoryScreen";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import ErrorState from "@/components/shared/ErrorState";
import { useAsync } from "@/hooks/useAsync";
import { getActiveServices } from "@/services/serviceService";
import { getBarbers } from "@/services/barberService";
import { ensureClientProfile } from "@/services/appointmentService";
import { getTenantIdBySlug } from "@/lib/supabaseHelpers";
import type { Product, Service } from "@/types";

type Tab = "home" | "store" | "orders" | "history";
type Step = "home" | "services" | "barber" | "datetime" | "confirm";
type StoreStep = "list" | "detail" | "cart" | "checkout";
const STEPS: Step[] = ["home", "services", "barber", "datetime", "confirm"];

const ClienteApp = () => {
  const [tab, setTab] = useState<Tab>("home");
  const [step, setStep] = useState<Step>("home");
  const [storeStep, setStoreStep] = useState<StoreStep>("list");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const { user } = useAuth();
  const { setManualTenantId } = useBarbershop();
  const [searchParams] = useSearchParams();
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [isResolvingTenant, setIsResolvingTenant] = useState(true);
  const [tenantError, setTenantError] = useState<string | null>(null);

  const slug = searchParams.get("b");

  // Resolve tenant ID from slug on mount
  useEffect(() => {
    async function resolveTenant() {
      if (!slug) {
        setTenantError("Nenhum código de barbearia fornecido.");
        setIsResolvingTenant(false);
        return;
      }

      try {
        const id = await getTenantIdBySlug(slug);
        setTenantId(id);
        setManualTenantId(id);
      } catch (err) {
        setTenantError(err instanceof Error ? err.message : "Barbearia não encontrada.");
      } finally {
        setIsResolvingTenant(false);
      }
    }
    resolveTenant();
  }, [slug]);

  const { data: services, isLoading: servicesLoading, error: servicesError, refetch: refetchServices } = useAsync<Service[]>(
    () => getActiveServices(tenantId || undefined), 
    [tenantId]
  );
  
  const { data: barbers } = useAsync(
    () => getBarbers(tenantId || undefined),
    [tenantId]
  );

  // Ensure client record exists on mount (only if logged in)
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        ensureClientProfile(tenantId).catch(console.error);
      }
    };
    if (tenantId) checkAuth();
  }, [tenantId]);

  const activeServices = services || [];
  const activeBarbers = barbers || [];

  const totalPrice = selectedServices.reduce((sum, id) => {
    const svc = activeServices.find((s) => s.id === id);
    return sum + (svc?.price || 0);
  }, 0);

  const totalDuration = selectedServices.reduce((sum, id) => {
    const svc = activeServices.find((s) => s.id === id);
    return sum + (svc?.duration || 0);
  }, 0);

  const stepIndex = STEPS.indexOf(step);
  const progressValue = (stepIndex / 4) * 100;

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const resetBookingFlow = () => {
    setStep("home");
    setSelectedServices([]);
    setSelectedBarber(null);
    setSelectedDate(null);
    setSelectedTime(null);
  };

  const goBack = () => {
    if (tab === "home" && stepIndex > 0) {
      const prevStep = STEPS[stepIndex - 1] || "home";
      setStep(prevStep);
      // Reset dependent selections when going back
      if (prevStep === "services") {
        setSelectedBarber(null);
        setSelectedDate(null);
        setSelectedTime(null);
      } else if (prevStep === "barber") {
        setSelectedDate(null);
        setSelectedTime(null);
      } else if (prevStep === "datetime") {
        setSelectedTime(null);
      }
    } else if (tab === "store") {
      if (storeStep === "checkout") setStoreStep("cart");
      else if (storeStep === "cart") setStoreStep("list");
      else if (storeStep === "detail") setStoreStep("list");
      else setTab("home");
    }
  };

  const showBackButton = (tab === "home" && step !== "home") || (tab === "store" && storeStep !== "list");

  const barbersMapped = activeBarbers.map(b => ({
    id: b.id,
    name: b.name,
    avatar: b.initials,
    rating: b.rating,
    reviews: b.reviews,
    specialty: b.specialties.join(', '),
  }));

  if (isResolvingTenant) {
    return (
      <div className="min-h-screen bg-background flex justify-center">
        <div className="w-full max-w-md flex items-center justify-center">
          <LoadingSpinner text="Identificando barbearia..." />
        </div>
      </div>
    );
  }

  if (tenantError) {
    return (
      <div className="min-h-screen bg-background flex justify-center">
        <div className="w-full max-w-md flex items-center justify-center p-4 text-center">
          <div className="space-y-4">
            <h1 className="text-xl font-bold text-destructive">Erro</h1>
            <p className="text-muted-foreground">{tenantError}</p>
          </div>
        </div>
      </div>
    );
  }

  if (servicesLoading && tab === "home" && step === "home") {
    return (
      <div className="min-h-screen bg-background flex justify-center">
        <div className="w-full max-w-md flex items-center justify-center">
          <LoadingSpinner text="Carregando..." />
        </div>
      </div>
    );
  }

  if (servicesError && tab === "home" && step === "home") {
    return (
      <div className="min-h-screen bg-background flex justify-center">
        <div className="w-full max-w-md flex items-center justify-center p-4">
          <ErrorState message={servicesError} onRetry={refetchServices} />
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (tab === "store") {
      switch (storeStep) {
        case "detail":
          return selectedProduct ? <ProductDetailScreen key="product-detail" product={selectedProduct} /> : null;
        case "cart":
          return <CartScreen key="cart" onCheckout={() => setStoreStep("checkout")} />;
        case "checkout":
          return <CheckoutScreen key="checkout" onComplete={() => { setStoreStep("list"); setTab("orders"); }} />;
        default:
          return (
            <StoreScreen
              key="store"
              onViewCart={() => setStoreStep("cart")}
              onViewProduct={(p) => { setSelectedProduct(p); setStoreStep("detail"); }}
            />
          );
      }
    }

    if (tab === "orders") {
      return <OrdersScreen key="orders" />;
    }

    if (tab === "history") {
      return <CutHistoryScreen key="history" />;
    }

    // Home tab - booking flow
    switch (step) {
      case "services":
        return (
          <ServicesScreen
            key="services"
            services={activeServices}
            selected={selectedServices}
            onToggle={toggleService}
            total={totalPrice}
            duration={totalDuration}
            onNext={() => setStep("barber")}
          />
        );
      case "barber":
        return (
          <BarberScreen
            key="barber"
            barbers={barbersMapped}
            selected={selectedBarber}
            onSelect={setSelectedBarber}
            onNext={() => setStep("datetime")}
          />
        );
      case "datetime": {
        // Resolve the actual barber ID for available slots
        const barberId = selectedBarber && selectedBarber !== "0"
          ? selectedBarber
          : activeBarbers[0]?.id || "";

        return (
          <DateTimeScreen
            key="datetime"
            tenantId={tenantId}
            barberId={barberId}
            serviceDuration={totalDuration}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            onSelectDate={(d) => setSelectedDate(d)}
            onSelectTime={(t) => setSelectedTime(t)}
            onNext={() => setStep("confirm")}
          />
        );
      }
      case "confirm": {
        const barberForConfirm = barbersMapped.find((b) => b.id === selectedBarber);
        const selectedServiceObjects = activeServices
          .filter((s) => selectedServices.includes(s.id))
          .map(s => ({ id: s.id, name: s.name, price: s.price, duration: s.duration }));

        return (
          <ConfirmScreen
            key="confirm"
            tenantId={tenantId}
            services={selectedServiceObjects}
            barber={barberForConfirm}
            date={selectedDate}
            time={selectedTime}
            total={totalPrice}
            duration={totalDuration}
            onConfirm={resetBookingFlow}
          />
        );
      }
      default:
        return <HomeScreen key="home" services={activeServices} onBook={() => setStep("services")} />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md relative flex flex-col">
        {/* Top bar with back button */}
        {showBackButton && (
          <div className="sticky top-0 z-20 bg-background/90 backdrop-blur-md border-b border-border">
            <div className="flex items-center gap-3 px-4 py-3">
              <button onClick={goBack} aria-label="Voltar" className="p-1 rounded-lg hover:bg-secondary transition-colors">
                <ArrowLeft size={20} className="text-foreground" />
              </button>
              {tab === "home" && (
                <div className="flex-1">
                  <Progress value={progressValue} className="h-1.5 bg-secondary" />
                </div>
              )}
              {tab === "home" && (
                <span className="text-xs text-muted-foreground font-medium">
                  {stepIndex}/4
                </span>
              )}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-md border-t border-border z-30">
          <div className="max-w-md mx-auto flex items-center justify-around py-2">
            {[
              { id: "home" as Tab, icon: Home, label: "Início" },
              { id: "store" as Tab, icon: ShoppingBag, label: "Loja" },
              ...(user ? [
                { id: "orders" as Tab, icon: ClipboardList, label: "Pedidos" },
                { id: "history" as Tab, icon: History, label: "Histórico" },
              ] : []),
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  if (item.id === "home") setStep("home");
                  if (item.id === "store") setStoreStep("list");
                }}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  tab === item.id ? "text-primary" : "text-muted-foreground"
                }`}
                style={{ minWidth: "64px", minHeight: "44px" }}
              >
                <item.icon size={20} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClienteApp;
