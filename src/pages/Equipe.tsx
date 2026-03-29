import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { getBarbers, createBarber, updateBarber, deleteBarber } from "@/services/barberService";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import ErrorState from "@/components/shared/ErrorState";
import BarberCard from "@/components/equipe/BarberCard";
import BarberFormDialog from "@/components/equipe/BarberFormDialog";
import BarberScheduleDialog from "@/components/equipe/BarberScheduleDialog";
import type { Barber, BarberSchedule } from "@/types";

const emptyForm = { name: "", role: "Barbeiro", phone: "", email: "", specialties: "", photo: "" };

const Equipe = () => {
  const { data: barbers, isLoading, error, refetch } = useAsync(getBarbers);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [editingBarber, setEditingBarber] = useState<Barber | null>(null);
  const [schedulingBarber, setSchedulingBarber] = useState<Barber | null>(null);
  const [form, setForm] = useState(emptyForm);

  const list = barbers || [];

  const filtered = list.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.role.toLowerCase().includes(search.toLowerCase()) ||
    b.specialties.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  const openAdd = () => {
    setEditingBarber(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (barber: Barber) => {
    setEditingBarber(barber);
    setForm({
      name: barber.name,
      role: barber.role,
      phone: barber.phone,
      email: barber.email,
      specialties: barber.specialties.join(", "),
      photo: barber.photo || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Nome é obrigatório");
      return;
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error("E-mail inválido");
      return;
    }

    if (form.phone && form.phone.replace(/\D/g, "").length < 10) {
      toast.error("Telefone deve ter pelo menos 10 dígitos");
      return;
    }

    const specs = form.specialties.split(",").map(s => s.trim()).filter(Boolean);
    const initials = form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

    try {
      if (editingBarber) {
        await updateBarber(editingBarber.id, {
          name: form.name,
          role: form.role,
          phone: form.phone,
          email: form.email,
          specialties: specs,
          photo: form.photo || editingBarber.photo,
        });
        toast.success("Profissional atualizado!");
      } else {
        await createBarber({
          name: form.name,
          role: form.role,
          phone: form.phone,
          email: form.email,
          specialties: specs,
          status: "ativo",
          photo: form.photo || undefined,
        });
        toast.success("Profissional adicionado!");
      }
      setDialogOpen(false);
      refetch();
    } catch {
      toast.error("Erro ao salvar profissional");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBarber(id);
      toast.success("Profissional removido!");
      refetch();
    } catch {
      toast.error("Erro ao excluir");
    }
  };

  const toggleStatus = async (id: string) => {
    const barber = list.find(b => b.id === id);
    if (!barber) return;
    try {
      await updateBarber(id, { status: barber.status === "ativo" ? "inativo" : "ativo" });
      toast.success("Status atualizado!");
      refetch();
    } catch {
      toast.error("Erro ao atualizar status");
    }
  };

  const openSchedule = (barber: Barber) => {
    setSchedulingBarber(barber);
    setScheduleDialogOpen(true);
  };

  const handleSaveSchedule = async (barberId: string, schedule: BarberSchedule[]) => {
    await updateBarber(barberId, { schedule });
    refetch();
  };

  if (isLoading) return <LoadingSpinner text="Carregando equipe..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            aria-label="Buscar profissional"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-foreground text-sm"
            placeholder="Buscar profissional..." />
        </div>
        <button onClick={openAdd} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg gold-gradient text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity">
          <Plus size={18} /> Adicionar
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-8 text-center text-muted-foreground"><p>Nenhum profissional encontrado</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((barber, i) => (
            <BarberCard
              key={barber.id}
              barber={barber}
              index={i}
              onEdit={openEdit}
              onDelete={handleDelete}
              onToggleStatus={toggleStatus}
              onSchedule={openSchedule}
            />
          ))}
        </div>
      )}

      <BarberFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingBarber={editingBarber}
        form={form}
        onFormChange={setForm}
        onSave={handleSave}
      />

      {schedulingBarber && (
        <BarberScheduleDialog
          open={scheduleDialogOpen}
          onOpenChange={setScheduleDialogOpen}
          barber={schedulingBarber}
          onSave={handleSaveSchedule}
        />
      )}
    </div>
  );
};

export default Equipe;
