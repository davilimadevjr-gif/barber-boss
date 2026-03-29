import { useState } from "react";
import { motion } from "framer-motion";
import { Search, ShoppingCart, Package, Plus, Minus } from "lucide-react";
import { useAsync } from "@/hooks/useAsync";
import { getProducts, getCategories } from "@/services/productService";
import { useCart } from "@/contexts/CartContext";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { toast } from "sonner";
import type { Product } from "@/types";
import { Badge } from "@/components/ui/badge";

interface StoreScreenProps {
  onViewCart: () => void;
  onViewProduct: (product: Product) => void;
}

const StoreScreen = ({ onViewCart, onViewProduct }: StoreScreenProps) => {
  const { data: products, isLoading } = useAsync(getProducts);
  const { data: categories } = useAsync(getCategories);
  const { addItem, itemCount } = useCart();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Todos");

  const activeProducts = products || [];
  const allCategories = ["Todos", ...(categories || [])];

  const filtered = activeProducts.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = activeCategory === "Todos" || p.category === activeCategory;
    return matchSearch && matchCategory;
  });

  const handleQuickAdd = (product: Product) => {
    addItem({
      productId: product.id,
      quantity: 1,
      priceAtTime: product.price,
      name: product.name,
    });
    toast.success(`${product.name} adicionado ao carrinho`);
  };

  if (isLoading) return <LoadingSpinner text="Carregando loja..." />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Loja</h1>
          <p className="text-sm text-muted-foreground">{activeProducts.length} produtos disponíveis</p>
        </div>
        <button
          onClick={onViewCart}
          className="relative w-11 h-11 rounded-full bg-secondary flex items-center justify-center hover:bg-primary/10 transition-colors"
        >
          <ShoppingCart size={20} className="text-foreground" />
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
              {itemCount}
            </span>
          )}
        </button>
      </div>

      {/* Search */}
      <div className="relative px-4">
        <Search size={18} className="absolute left-7 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar produto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm"
        />
      </div>

      {/* Categories */}
      <div className="flex gap-2 px-4 overflow-x-auto pb-1 scrollbar-hide">
        {allCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              activeCategory === cat
                ? "gold-gradient text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:bg-primary/10"
            }`}
            style={{ minHeight: "36px" }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products */}
      {filtered.length === 0 ? (
        <div className="px-4">
          <EmptyState icon={Package} title="Nenhum produto encontrado" subtitle="Tente buscar por outro termo" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4">
          {filtered.map((product) => (
            <div key={product.id} className="glass-card overflow-hidden" onClick={() => onViewProduct(product)}>
              <div className="h-32 bg-secondary flex items-center justify-center">
                {product.images[0] ? (
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <Package size={32} className="text-muted-foreground/30" />
                )}
              </div>
              <div className="p-3 space-y-2">
                <h3 className="text-sm font-semibold truncate">{product.name}</h3>
                <p className="text-xs text-muted-foreground line-clamp-1">{product.category}</p>
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-bold text-primary text-sm">R$ {product.price.toFixed(2)}</span>
                    {product.stock <= 0 && (
                      <span className="text-[10px] text-destructive font-medium uppercase">Indisponível</span>
                    )}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); if (product.stock > 0) handleQuickAdd(product); }}
                    disabled={product.stock <= 0}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-primary-foreground transition-all ${
                      product.stock > 0 ? "gold-gradient hover:opacity-90" : "bg-muted cursor-not-allowed opacity-50"
                    }`}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating cart bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/90 backdrop-blur-md border-t border-border z-30">
          <div className="max-w-md mx-auto">
            <button
              onClick={onViewCart}
              className="w-full rounded-xl gold-gradient text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              style={{ minHeight: "48px" }}
            >
              <ShoppingCart size={18} />
              Ver Carrinho ({itemCount} {itemCount === 1 ? "item" : "itens"})
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default StoreScreen;
