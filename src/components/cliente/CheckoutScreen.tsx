import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Truck, Store } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { createOrder } from "@/services/orderService";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import { useAuth } from "@/contexts/AuthContext";

interface CheckoutScreenProps {
  onComplete: () => void;
}

const CheckoutScreen = ({ onComplete }: CheckoutScreenProps) => {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">("pickup");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!name || !phone) {
      toast.error("Preencha nome e telefone");
      return;
    }
    setSubmitting(true);
    try {
      // Resolve the correct client_id from the clients table
      const { getMyClientId } = await import("@/services/appointmentService");
      const clientId = await getMyClientId();

      if (!clientId) {
        toast.error("Perfil de cliente não encontrado. Tente novamente em instantes.");
        setSubmitting(false);
        return;
      }

      await createOrder({
        clientId,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          priceAtTime: i.priceAtTime,
        })),
        total,
        deliveryType,
      });
      clearCart();
      setSuccess(true);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao criar pedido");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center px-4 pt-20 space-y-4 text-center">
        <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center">
          <CheckCircle2 size={40} className="text-success" />
        </div>
        <h1 className="font-display text-2xl font-bold">Pedido Confirmado!</h1>
        <p className="text-sm text-muted-foreground">Seu pedido foi enviado com sucesso. Acompanhe o status na aba "Meus Pedidos".</p>
        <Button onClick={onComplete} className="gold-gradient text-primary-foreground mt-4" style={{ minHeight: "44px" }}>
          Voltar à Loja
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 pb-6">
      <div className="px-4 pt-6">
        <h1 className="font-display text-2xl font-bold">Checkout</h1>
        <p className="text-sm text-muted-foreground">Confirme seus dados para finalizar</p>
      </div>

      <div className="px-4 space-y-4">
        {/* Client info */}
        <div className="glass-card p-4 space-y-3">
          <h2 className="text-sm font-semibold">Seus Dados</h2>
          <div>
            <Label>Nome *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome completo" />
          </div>
          <div>
            <Label>Telefone *</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 99999-9999" />
          </div>
        </div>

        {/* Delivery type */}
        <div className="glass-card p-4 space-y-3">
          <h2 className="text-sm font-semibold">Entrega</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { type: "pickup" as const, icon: Store, label: "Retirada", desc: "Retire na barbearia" },
              { type: "delivery" as const, icon: Truck, label: "Entrega", desc: "Receba em casa" },
            ].map((opt) => (
              <button
                key={opt.type}
                onClick={() => setDeliveryType(opt.type)}
                className={`p-3 rounded-xl border-2 transition-all text-left ${
                  deliveryType === opt.type ? "border-primary bg-primary/5" : "border-border"
                }`}
                style={{ minHeight: "44px" }}
              >
                <opt.icon size={20} className={deliveryType === opt.type ? "text-primary" : "text-muted-foreground"} />
                <p className="text-sm font-medium mt-1">{opt.label}</p>
                <p className="text-[10px] text-muted-foreground">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Order summary */}
        <div className="glass-card p-4 space-y-2">
          <h2 className="text-sm font-semibold">Resumo</h2>
          {items.map((item) => (
            <div key={item.productId} className="flex justify-between text-sm">
              <span className="text-muted-foreground">{item.quantity}x {item.name}</span>
              <span>R$ {(item.priceAtTime * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="flex justify-between pt-2 border-t border-border">
            <span className="font-semibold">Total</span>
            <span className="font-bold text-primary text-lg">R$ {total.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment placeholder */}
        <div className="glass-card p-4">
          <h2 className="text-sm font-semibold mb-2">Pagamento</h2>
          <p className="text-xs text-muted-foreground">Pagamento será realizado no momento da {deliveryType === "pickup" ? "retirada" : "entrega"}.</p>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full gold-gradient text-primary-foreground font-semibold text-base"
          style={{ minHeight: "48px" }}
        >
          {submitting ? "Processando..." : `Confirmar Pedido — R$ ${total.toFixed(2)}`}
        </Button>
      </div>
    </motion.div>
  );
};

export default CheckoutScreen;
