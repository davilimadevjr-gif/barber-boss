import { motion } from "framer-motion";
import { ShoppingBag, Clock } from "lucide-react";
import { useAsync } from "@/hooks/useAsync";
import { getOrdersByClient } from "@/services/orderService";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import StatusBadge from "@/components/shared/StatusBadge";
import type { Order } from "@/types";

import { useAuth } from "@/contexts/AuthContext";

const statusLabel = (s: Order["status"]) => {
  const map: Record<Order["status"], string> = {
    awaiting_payment: "Aguardando",
    paid: "Pago",
    preparing: "Preparando",
    ready: "Pronto",
    delivered: "Entregue",
    cancelled: "Cancelado",
    no_show: "Não compareceu",
  };
  return map[s];
};

const statusVariant = (s: Order["status"]) => {
  switch (s) {
    case "awaiting_payment": return "pending" as const;
    case "paid": return "confirmed" as const;
    case "preparing": return "pending" as const;
    case "ready": return "confirmed" as const;
    case "delivered": return "completed" as const;
    case "cancelled": return "cancelled" as const;
    case "no_show": return "cancelled" as const;
    default: return "pending" as const;
  }
};

const OrdersScreen = () => {
  const { user } = useAuth();
  const { data: orders, isLoading } = useAsync(async () => {
    const { getMyClientId } = await import("@/services/appointmentService");
    const id = await getMyClientId();
    return id ? getOrdersByClient(id) : [];
  });

  if (isLoading) return <LoadingSpinner text="Carregando pedidos..." />;

  const list = orders || [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 pb-6">
      <div className="px-4 pt-6">
        <h1 className="font-display text-2xl font-bold">Meus Pedidos</h1>
        <p className="text-sm text-muted-foreground">{list.length} {list.length === 1 ? "pedido" : "pedidos"}</p>
      </div>

      {list.length === 0 ? (
        <div className="px-4">
          <EmptyState icon={ShoppingBag} title="Nenhum pedido" subtitle="Seus pedidos aparecerão aqui" />
        </div>
      ) : (
        <div className="px-4 space-y-3">
          {list.map((order) => (
            <div key={order.id} className="glass-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Pedido #{order.id.slice(-6)}</span>
                <StatusBadge status={order.status} />
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock size={12} />
                <span>{new Date(order.createdAt).toLocaleDateString("pt-BR")}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-xs text-muted-foreground">
                  {order.items.length} {order.items.length === 1 ? "item" : "itens"} • {order.deliveryType === "pickup" ? "Retirada" : "Entrega"}
                </span>
                <span className="font-bold text-primary text-sm">R$ {order.total.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default OrdersScreen;
