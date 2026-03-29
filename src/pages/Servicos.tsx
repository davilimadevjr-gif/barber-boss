import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { getServices, createService, updateService, deleteService } from "@/services/serviceService";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import ErrorState from "@/components/shared/ErrorState";
import ServiceCard from "@/components/servicos/ServiceCard";
import ServiceFormDialog from "@/components/servicos/ServiceFormDialog";
import type { Service } from "@/types";

const emptyForm = { name: "", duration: "30", price: "", description: "", photo: "" };

const Servicos = () => {
  const { data: services, isLoading, error, refetch } = useAsync(getServices);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [form, setForm] = useState(emptyForm);

  const list = services || [];

  const filtered = list.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.description || "").toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingService(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditingService(service);
    setForm({
      name: service.name,
      duration: String(service.duration),
      price: String(service.price),
      description: service.description || "",
      photo: service.photo || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Nome do serviço é obrigatório");
      return;
    }
    
    const priceNum = Number(form.price);
    const durationNum = Number(form.duration);

    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error("O preço deve ser um valor válido positivo");
      return;
    }

    if (isNaN(durationNum) || durationNum <= 0) {
      toast.error("A duração deve ser um valor válido em minutos");
      return;
    }

    try {
      if (editingService) {
        await updateService(editingService.id, {
          name: form.name,
          duration: Number(form.duration),
          price: Number(form.price),
          description: form.description,
          photo: form.photo || editingService.photo,
        });
        toast.success("Serviço atualizado!");
      } else {
        await createService({
          name: form.name,
          duration: Number(form.duration),
          price: Number(form.price),
          description: form.description,
          active: true,
          photo: form.photo || undefined,
        });
        toast.success("Serviço adicionado!");
      }
      setDialogOpen(false);
      refetch();
    } catch {
      toast.error("Erro ao salvar serviço");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteService(id);
      toast.success("Serviço removido!");
      refetch();
    } catch {
      toast.error("Erro ao excluir");
    }
  };

  const toggleActive = async (id: string) => {
    const svc = list.find(s => s.id === id);
    if (!svc) return;
    try {
      await updateService(id, { active: !svc.active });
      toast.success("Status atualizado!");
      refetch();
    } catch {
      toast.error("Erro ao atualizar");
    }
  };

  if (isLoading) return <LoadingSpinner text="Carregando serviços..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} aria-label="Buscar serviço" className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-foreground text-sm" placeholder="Buscar serviço..." />
        </div>
        <button onClick={openAdd} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg gold-gradient text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity">
          <Plus size={18} /> Adicionar Serviço
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-8 text-center text-muted-foreground"><p>Nenhum serviço encontrado</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {filtered.map((service, i) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={i}
              onEdit={openEdit}
              onDelete={handleDelete}
              onToggleActive={toggleActive}
            />
          ))}
        </div>
      )}

      <ServiceFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingService={editingService}
        form={form}
        onFormChange={setForm}
        onSave={handleSave}
      />
    </div>
  );
};

export default Servicos;
