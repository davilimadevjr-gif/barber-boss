import { useRef } from "react";
import { Camera } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePhotoUpload } from "@/hooks/usePhotoUpload";
import type { Barber } from "@/types";

interface BarberFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingBarber: Barber | null;
  form: { name: string; role: string; phone: string; email: string; specialties: string; photo: string };
  onFormChange: (form: BarberFormDialogProps["form"]) => void;
  onSave: () => void;
}

const BarberFormDialog = ({ open, onOpenChange, editingBarber, form, onFormChange, onSave }: BarberFormDialogProps) => {
  const { inputRef, openFilePicker, handleFileChange } = usePhotoUpload({
    onUpload: (url) => onFormChange({ ...form, photo: url }),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">{editingBarber ? "Editar Profissional" : "Novo Profissional"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          {/* Photo upload */}
          <div className="flex flex-col items-center gap-2">
            <div onClick={openFilePicker} className="relative w-20 h-20 rounded-full cursor-pointer group">
              {form.photo ? (
                <img src={form.photo} alt="Foto" className="w-20 h-20 rounded-full object-cover border-2 border-primary/30" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-secondary border-2 border-dashed border-border flex items-center justify-center">
                  <Camera size={24} className="text-muted-foreground" />
                </div>
              )}
              <div className="absolute inset-0 rounded-full bg-background/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera size={20} className="text-foreground" />
              </div>
            </div>
            <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            <span className="text-xs text-muted-foreground">Toque para adicionar foto</span>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Nome completo</label>
            <input value={form.name} onChange={e => onFormChange({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm" placeholder="Nome do profissional" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Cargo</label>
            <select value={form.role} onChange={e => onFormChange({ ...form, role: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm">
              <option>Barbeiro Junior</option>
              <option>Barbeiro</option>
              <option>Barbeiro Senior</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Telefone</label>
            <input value={form.phone} onChange={e => onFormChange({ ...form, phone: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm" placeholder="(11) 99999-9999" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">E-mail</label>
            <input value={form.email} onChange={e => onFormChange({ ...form, email: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm" placeholder="email@email.com" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Especialidades (separar por vírgula)</label>
            <input value={form.specialties} onChange={e => onFormChange({ ...form, specialties: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm" placeholder="Corte Degradê, Barba" />
          </div>
          <button onClick={onSave} className="w-full py-3 rounded-lg gold-gradient text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
            {editingBarber ? "Salvar Alterações" : "Adicionar Profissional"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BarberFormDialog;
