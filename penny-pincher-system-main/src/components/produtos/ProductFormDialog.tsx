import { useState, useEffect } from "react";
import { toast } from "sonner";
import { createProduct, updateProduct } from "@/services/productService";
import type { Product } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import ImageUpload from "@/components/shared/ImageUpload";



interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct: Product | null;
  onSaved: () => void;
}

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category: "Pomada",
  active: true,
  images: [] as string[],
};

const ProductFormDialog = ({ open, onOpenChange, editingProduct, onSaved }: ProductFormDialogProps) => {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (editingProduct) {
        setForm({
          name: editingProduct.name,
          description: editingProduct.description,
          price: String(editingProduct.price),
          stock: String(editingProduct.stock),
          category: editingProduct.category,
          active: editingProduct.active,
          images: [...editingProduct.images],
        });
      } else {
        setForm(emptyForm);
      }
    }
  }, [open, editingProduct]);

  const handleSave = async () => {
    if (!form.name || !form.price) {
      toast.error("Preencha nome e preço");
      return;
    }
    setSaving(true);
    try {
      const data = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        stock: parseInt(form.stock) || 0,
        category: form.category,
        images: form.images,
        active: form.active,
      };
      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
        toast.success("Produto atualizado!");
      } else {
        await createProduct(data);
        toast.success("Produto cadastrado!");
      }
      onOpenChange(false);
      onSaved();
    } catch {
      toast.error("Erro ao salvar produto");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">
            {editingProduct ? "Editar Produto" : "Novo Produto"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {/* Image upload */}
          <div>
            <Label className="mb-2 block">Fotos do produto</Label>
            <ImageUpload
              images={form.images}
              onChange={(images) => setForm({ ...form, images })}
              maxImages={4}
            />
          </div>

          <div>
            <Label>Nome *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Pomada Modeladora" />
          </div>
          <div>
            <Label>Descrição</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descreva o produto..." rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Preço (R$) *</Label>
              <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" min="0" step="0.01" />
            </div>
            <div>
              <Label>Estoque</Label>
              <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="0" min="0" />
            </div>
          </div>
          <div>
            <Label>Categoria</Label>
            <Input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Ex: Pomada, Shampoo, Kit..."
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="product-active"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="rounded border-border"
            />
            <Label htmlFor="product-active" className="cursor-pointer">Produto ativo</Label>
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full gold-gradient text-primary-foreground">
            {saving ? "Salvando..." : editingProduct ? "Atualizar" : "Cadastrar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductFormDialog;
