import { useState } from "react";
import { motion } from "framer-motion";
import { Package, Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";

interface ProductDetailScreenProps {
  product: Product;
}

const ProductDetailScreen = ({ product }: ProductDetailScreenProps) => {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  const handleAdd = () => {
    addItem({
      productId: product.id,
      quantity,
      priceAtTime: product.price,
      name: product.name,
    });
    toast.success(`${product.name} adicionado ao carrinho`);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 pb-6">
      {/* Image */}
      <div className="w-full h-64 bg-secondary flex items-center justify-center">
        {product.images[0] ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <Package size={60} className="text-muted-foreground/30" />
        )}
      </div>

      <div className="px-4 space-y-4">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">{product.category}</p>
          <h1 className="font-display text-2xl font-bold mt-1">{product.name}</h1>
          <p className="text-2xl font-bold text-primary mt-2">R$ {product.price.toFixed(2)}</p>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {product.description || "Sem descrição disponível."}
        </p>

        <div className="text-xs text-muted-foreground">
          {product.stock > 0 ? `${product.stock} unidades em estoque` : "Produto indisponível"}
        </div>

        {/* Quantity */}
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium">Quantidade</span>
          <div className="flex items-center gap-3 bg-secondary rounded-xl px-3 py-2">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-background transition-colors"
            >
              <Minus size={16} />
            </button>
            <span className="w-8 text-center font-semibold">{quantity}</span>
            <button
              onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-background transition-colors"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Add to cart */}
        <Button
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="w-full gold-gradient text-primary-foreground font-semibold text-base gap-2"
          style={{ minHeight: "48px" }}
        >
          <ShoppingCart size={18} />
          Adicionar ao Carrinho — R$ {(product.price * quantity).toFixed(2)}
        </Button>
      </div>
    </motion.div>
  );
};

export default ProductDetailScreen;
