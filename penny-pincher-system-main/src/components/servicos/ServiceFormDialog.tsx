import { Camera, Image } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePhotoUpload } from "@/hooks/usePhotoUpload";
import type { Service } from "@/types";

interface ServiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingService: Service | null;
  form: { name: string; duration: string; price: string; description: string; photo: string };
  onFormChange: (form: ServiceFormDialogProps["form"]) => void;
  onSave: () => void;
}

const ServiceFormDialog = ({ open, onOpenChange, editingService, form, onFormChange, onSave }: ServiceFormDialogProps) => {
  const { inputRef, openFilePicker, handleFileChange } = usePhotoUpload({
    onUpload: (url) => onFormChange({ ...form, photo: url }),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">{editingService ? "Editar Serviço" : "Novo Serviço"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          {/* Photo upload */}
          <div>
            <label className="block text-sm font-medium mb-1.5">Foto do serviço</label>
            <div
              onClick={openFilePicker}
              className="relative w-full h-32 rounded-lg cursor-pointer group overflow-hidden border-2 border-dashed border-border hover:border-primary/50 transition-colors"
            >
              {form.photo ? (
                <img src={form.photo} alt="Foto" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-secondary/50">
                  <Image size={28} className="text-muted-foreground mb-1" />
                  <span className="text-xs text-muted-foreground">Adicionar foto do corte</span>
                </div>
              )}
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera size={24} className="text-foreground" />
              </div>
            </div>
            <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Nome do serviço</label>
            <input value={form.name} onChange={e => onFormChange({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm" placeholder="Ex: Corte Degradê" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">Duração (min)</label>
              <input type="number" value={form.duration} onChange={e => onFormChange({ ...form, duration: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Preço (R$)</label>
              <input type="number" value={form.price} onChange={e => onFormChange({ ...form, price: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm" placeholder="0" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Descrição</label>
            <input value={form.description} onChange={e => onFormChange({ ...form, description: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm" placeholder="Breve descrição do serviço" />
          </div>
          <button onClick={onSave} className="w-full py-3 rounded-lg gold-gradient text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
            {editingService ? "Salvar Alterações" : "Adicionar Serviço"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceFormDialog;
