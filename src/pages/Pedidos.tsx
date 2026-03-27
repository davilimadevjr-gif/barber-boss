import { useState } from "react";
import { ShoppingBag, Eye, Search } from "lucide-react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { getOrders, updateOrderStatus } from "@/services/orderService";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import ErrorState from "@/components/shared/ErrorState";
import EmptyState from "@/components/shared/EmptyState";
import StatusBadge from "@/components/shared/StatusBadge";
import type { Order } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const STATUS_OPTIONS: { value: Order["status"]; label: string }[] = [
  { value: "awaiting_payment", label: "Aguardando Pgto" },
  { value: "paid", label: "Pago" },
  { value: "ready", label: "Pronto" },
  { value: "delivered", label: "Entregue" },
  { value: "cancelled", label: "Cancelado" },
];

const statusLabel = (s: Order["status"]) =>
  STATUS_OPTIONS.find((o) => o.value === s)?.label || s;

const statusVariant = (s: Order["status"]) => {
  switch (s) {
    case "awaiting_payment": return "pending" as const;
    case "paid": return "confirmed" as const;
    case "ready": return "confirmed" as const;
    case "delivered": return "completed" as const;
    case "cancelled": return "cancelled" as const;
    default: return "pending" as const;
  }
};

const Pedidos = () => {
  const { data: orders, isLoading, error, refetch } = useAsync(getOrders);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  const list = orders || [];

  const filtered = list.filter((o) => {
    const matchSearch = o.id.includes(search) || o.clientId.includes(search);
    const matchStatus = filterStatus === "all" || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleStatusChange = async (orderId: string, newStatus: Order["status"]) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success("Status atualizado!");
      refetch();
    } catch {
      toast.error("Erro ao atualizar status");
    }
  };

  if (isLoading) return <LoadingSpinner text="Carregando pedidos..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Pedidos</h2>
        <p className="text-sm text-muted-foreground">{list.length} pedidos no total</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar pedido..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos status</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Nenhum pedido encontrado" subtitle="Os pedidos dos clientes aparecerão aqui" />
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <div key={order.id} className="glass-card p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">Pedido #{order.id.slice(-6)}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {order.items.length} {order.items.length === 1 ? "item" : "itens"} • {order.deliveryType === "pickup" ? "Retirada" : "Entrega"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString("pt-BR")} às {new Date(order.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-primary">R$ {order.total.toFixed(2)}</span>
                  <Select value={order.status} onValueChange={(v) => handleStatusChange(order.id, v as Order["status"])}>
                    <SelectTrigger className="w-36 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="sm" onClick={() => setDetailOrder(order)} className="h-8">
                    <Eye size={16} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Dialog */}
      <Dialog open={!!detailOrder} onOpenChange={() => setDetailOrder(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Pedido #{detailOrder?.id.slice(-6)}</DialogTitle>
          </DialogHeader>
          {detailOrder && (
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <p className="text-sm font-medium">Itens</p>
                {detailOrder.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm p-2 bg-secondary rounded-lg">
                    <span>{item.quantity}x Produto</span>
                    <span className="font-medium">R$ {(item.priceAtTime * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-2 border-t border-border">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-primary">R$ {detailOrder.total.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-muted-foreground">Entrega</p>
                  <p className="font-medium">{detailOrder.deliveryType === "pickup" ? "Retirada" : "Entrega"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Data</p>
                  <p className="font-medium">{new Date(detailOrder.createdAt).toLocaleDateString("pt-BR")}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Pedidos;
