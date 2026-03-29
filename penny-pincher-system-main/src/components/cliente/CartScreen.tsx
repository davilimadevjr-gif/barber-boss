import { motion } from "framer-motion";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";

interface CartScreenProps {
  onCheckout: () => void;
}

const CartScreen = ({ onCheckout }: CartScreenProps) => {
  const { items, total, updateQuantity, removeItem, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-4 pt-10">
        <EmptyState icon={ShoppingBag} title="Carrinho vazio" subtitle="Adicione produtos da loja para continuar" />
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 pb-6">
      <div className="px-4 pt-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Carrinho</h1>
          <button onClick={clearCart} className="text-xs text-destructive hover:underline">
            Limpar tudo
          </button>
        </div>
      </div>

      <div className="px-4 space-y-3">
        {items.map((item) => (
          <div key={item.productId} className="glass-card p-4 flex items-center gap-3">
            <div className="w-16 h-16 rounded-lg bg-secondary flex items-center justify-center shrink-0">
              <ShoppingBag size={24} className="text-muted-foreground/30" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold truncate">{item.name}</h3>
              <p className="text-sm font-bold text-primary">R$ {item.priceAtTime.toFixed(2)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                className="w-7 h-7 rounded-md bg-secondary flex items-center justify-center hover:bg-primary/10 transition-colors"
              >
                <Minus size={14} />
              </button>
              <span className="text-sm font-semibold w-6 text-center">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                className="w-7 h-7 rounded-md bg-secondary flex items-center justify-center hover:bg-primary/10 transition-colors"
              >
                <Plus size={14} />
              </button>
            </div>
            <button onClick={() => removeItem(item.productId)} className="text-destructive hover:text-destructive/80 transition-colors">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="px-4 space-y-3">
        <div className="glass-card p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">R$ {total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm border-t border-border pt-2">
            <span className="font-semibold">Total</span>
            <span className="font-bold text-primary text-lg">R$ {total.toFixed(2)}</span>
          </div>
        </div>

        <Button
          onClick={onCheckout}
          className="w-full gold-gradient text-primary-foreground font-semibold text-base"
          style={{ minHeight: "48px" }}
        >
          Finalizar Compra
        </Button>
      </div>
    </motion.div>
  );
};

export default CartScreen;
