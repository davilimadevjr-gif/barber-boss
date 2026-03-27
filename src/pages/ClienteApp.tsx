import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { ArrowLeft, Home, ShoppingBag, ClipboardList, Calendar, History } from "lucide-react";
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
import { getAvailableSlots } from "@/services/appointmentService";
import type { Service, Barber, Product } from "@/types";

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
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const { data: services, isLoading: servicesLoading, error: servicesError, refetch: refetchServices } = useAsync(getActiveServices);
  const { data: barbers } = useAsync(getBarbers);
  const { data: slotsData } = useAsync(getAvailableSlots);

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

  const goBack = () => {
    if (tab === "home" && stepIndex > 0) {
      setStep(STEPS[stepIndex - 1] || "home");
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
      case "datetime":
        return slotsData ? (
          <DateTimeScreen
            key="datetime"
            dates={slotsData.dates}
            timeSlots={slotsData.timeSlots}
            unavailable={slotsData.unavailable}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            onSelectDate={setSelectedDate}
            onSelectTime={setSelectedTime}
            onNext={() => setStep("confirm")}
          />
        ) : null;
      case "confirm":
        return (
          <ConfirmScreen
            key="confirm"
            services={activeServices.filter((s) => selectedServices.includes(s.id)).map(s => ({ id: s.id, name: s.name, price: s.price, duration: s.duration }))}
            barber={barbersMapped.find((b) => b.id === selectedBarber)}
            date={slotsData?.dates.find((d) => d.date === selectedDate)}
            time={selectedTime}
            total={totalPrice}
            duration={totalDuration}
            onConfirm={() => {
              setStep("home");
              setSelectedServices([]);
              setSelectedBarber(null);
              setSelectedDate(null);
              setSelectedTime(null);
            }}
          />
        );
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
              { id: "orders" as Tab, icon: ClipboardList, label: "Pedidos" },
              { id: "history" as Tab, icon: History, label: "Histórico" },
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
