import { Edit2, Trash2, Eye, EyeOff, AlertTriangle, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleActive: (product: Product) => void;
}

const ProductCard = ({ product, onEdit, onDelete, onToggleActive }: ProductCardProps) => {
  return (
    <div className="glass-card overflow-hidden group">
      <div className="h-40 bg-secondary flex items-center justify-center relative">
        {product.images[0] ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <Package size={40} className="text-muted-foreground/30" />
        )}
        {product.images.length > 1 && (
          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-background/80 backdrop-blur-sm text-[10px] font-medium text-foreground">
            +{product.images.length - 1} fotos
          </span>
        )}
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-sm truncate">{product.name}</h3>
            <p className="text-xs text-muted-foreground truncate">{product.category}</p>
          </div>
          <Badge variant={product.active ? "default" : "secondary"} className={product.active ? "bg-success text-white" : ""}>
            {product.active ? "Ativo" : "Inativo"}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">{product.description || "Sem descrição"}</p>
        <div className="flex items-center justify-between">
          <span className="font-bold text-primary">R$ {product.price.toFixed(2)}</span>
          <div className="flex items-center gap-1">
            {product.stock <= 5 && product.stock > 0 && (
              <AlertTriangle size={14} className="text-warning" />
            )}
            <span className={`text-xs font-medium ${product.stock === 0 ? "text-destructive" : product.stock <= 5 ? "text-warning" : "text-muted-foreground"}`}>
              {product.stock === 0 ? "Sem estoque" : `${product.stock} un.`}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 pt-2 border-t border-border">
          <Button variant="ghost" size="sm" onClick={() => onEdit(product)} className="flex-1 gap-1 text-xs h-8">
            <Edit2 size={14} /> Editar
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onToggleActive(product)} className="gap-1 text-xs h-8">
            {product.active ? <EyeOff size={14} /> : <Eye size={14} />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(product)}
            className="text-destructive hover:text-destructive gap-1 text-xs h-8"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
