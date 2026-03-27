import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Store, MapPin, Phone, Mail, Instagram, Globe, CreditCard,
  Camera, Save, Upload, Power
} from "lucide-react";
import { toast } from "sonner";
import { useBarbershop } from "@/contexts/BarbershopContext";
import { Switch } from "@/components/ui/switch";

const defaultConfig = {
  name: "",
  slogan: "",
  address: "",
  whatsapp: "",
  email: "",
  instagram: "",
  website: "",
  description: "",
};

const initialPayments = [
  { name: "Dinheiro", enabled: true },
  { name: "PIX", enabled: true },
  { name: "Cartão de Crédito", enabled: true },
  { name: "Cartão de Débito", enabled: true },
  { name: "Vale Refeição", enabled: false },
];

const Configuracoes = () => {
  const { settings, updateSettings } = useBarbershop();
  const [config, setConfig] = useState(defaultConfig);
  const [payments, setPayments] = useState(initialPayments);
  const [isOpen, setIsOpen] = useState(true);
  const [showWebsite, setShowWebsite] = useState(true);

  useEffect(() => {
    if (settings) {
      setConfig({
        name: settings.name || "",
        slogan: settings.slogan || "",
        address: settings.address || "",
        whatsapp: settings.whatsapp || settings.phone || "",
        email: settings.email || "",
        instagram: settings.instagram || "",
        website: settings.website || "",
        description: settings.description || "",
      });
      setIsOpen(settings.isOpen ?? true);
      setShowWebsite(settings.showWebsite ?? true);
    }
  }, [settings]);

  const updateField = (field: string, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const togglePayment = (index: number) => {
    setPayments(prev => prev.map((p, i) => i === index ? { ...p, enabled: !p.enabled } : p));
  };

  const handleSave = async () => {
    try {
      await updateSettings({
        ...config,
        phone: config.whatsapp,
        isOpen,
        showWebsite,
      });
      toast.success("Configurações salvas com sucesso!");
    } catch {
      toast.error("Erro ao salvar configurações");
    }
  };

  const fields = [
    { label: "Nome da Barbearia", key: "name", icon: Store },
    { label: "Slogan", key: "slogan", icon: Store },
    { label: "Endereço", key: "address", icon: MapPin },
    { label: "WhatsApp", key: "whatsapp", icon: Phone },
    { label: "E-mail", key: "email", icon: Mail },
    { label: "Instagram", key: "instagram", icon: Instagram },
    { label: "Website (opcional)", key: "website", icon: Globe },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Status da Barbearia */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 sm:p-6">
        <h3 className="font-display text-base sm:text-lg font-semibold mb-4 flex items-center gap-2">
          <Power size={20} className="text-primary" /> Status da Barbearia
        </h3>
        <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${isOpen ? "bg-success" : "bg-destructive"}`} />
            <div>
              <p className="text-sm font-semibold">{isOpen ? "Barbearia Aberta" : "Barbearia Fechada"}</p>
              <p className="text-xs text-muted-foreground">
                {isOpen ? "Clientes podem ver que você está aberto" : "Clientes verão que você está fechado"}
              </p>
            </div>
          </div>
          <Switch checked={isOpen} onCheckedChange={setIsOpen} />
        </div>

        <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30 mt-3">
          <div className="flex items-center gap-3">
            <Globe size={16} className="text-muted-foreground" />
            <div>
              <p className="text-sm font-semibold">Exibir Website</p>
              <p className="text-xs text-muted-foreground">
                {showWebsite ? "O link do site aparece para os clientes" : "O link do site está oculto"}
              </p>
            </div>
          </div>
          <Switch checked={showWebsite} onCheckedChange={setShowWebsite} />
        </div>
      </motion.div>

      {/* Informações */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card p-4 sm:p-6">
        <h3 className="font-display text-base sm:text-lg font-semibold mb-4 sm:mb-6 flex items-center gap-2">
          <Store size={20} className="text-primary" /> Informações da Barbearia
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {fields.map((field) => (
            <div key={field.key}>
              <label className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5 flex items-center gap-1.5">
                <field.icon size={14} className="text-muted-foreground" /> {field.label}
              </label>
              <input
                value={config[field.key as keyof typeof config]}
                onChange={e => updateField(field.key, e.target.value)}
                className="w-full px-3 sm:px-4 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-foreground text-sm"
              />
            </div>
          ))}
          <div className="md:col-span-2">
            <label className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5">Descrição</label>
            <textarea
              rows={3}
              value={config.description}
              onChange={e => updateField("description", e.target.value)}
              className="w-full px-3 sm:px-4 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-foreground text-sm resize-none"
            />
          </div>
        </div>
      </motion.div>

        {/* Logo e Fotos */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-4 sm:p-6">
        <h3 className="font-display text-base sm:text-lg font-semibold mb-4 sm:mb-6 flex items-center gap-2">
          <Camera size={20} className="text-primary" /> Logo e Fotos
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* LOGO UPLOAD */}
          <div>
            <label className="block text-xs sm:text-sm font-medium text-foreground/80 mb-2 sm:mb-3">Logo</label>
            <div className="relative border-2 border-dashed border-border rounded-xl p-6 sm:p-8 text-center hover:border-primary/50 transition-colors cursor-pointer group flex flex-col items-center justify-center min-h-[160px]">
              <input
                type="file"
                accept="image/png, image/jpeg"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 2 * 1024 * 1024) return toast.error("O logo deve ter até 2MB");
                  
                  toast.loading("Enviando logo...");
                  const fileExt = file.name.split('.').pop();
                  const fileName = `logo_${Date.now()}.${fileExt}`;
                  
                  const { supabase } = await import('@/integrations/supabase/client');
                  const { data: authData } = await supabase.auth.getUser();
                  const tenantId = authData.user?.user_metadata?.tenant_id;
                  
                  if (!tenantId) return toast.error("Tenant ID não encontrado");

                  const filePath = `${tenantId}/${fileName}`;
                  const { error } = await supabase.storage.from('logos').upload(filePath, file);
                  
                  if (error) {
                    toast.dismiss();
                    toast.error("Erro ao enviar logo");
                    return;
                  }
                  
                  const { data: { publicUrl } } = supabase.storage.from('logos').getPublicUrl(filePath);
                  updateSettings({ logo: publicUrl });
                  toast.dismiss();
                  toast.success("Logo atualizado! (Pode levar alguns minutos para os clientes verem)");
                }}
              />
              {settings?.logo ? (
                <img src={settings.logo} alt="Logo" className="max-h-24 object-contain" />
              ) : (
                <>
                  <Upload size={28} className="text-muted-foreground mb-2" />
                  <p className="text-xs sm:text-sm text-muted-foreground">Toque para enviar</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG ou JPG, até 2MB</p>
                </>
              )}
            </div>
          </div>

          {/* FOTOS UPLOAD */}
          <div>
            <label className="block text-xs sm:text-sm font-medium text-foreground/80 mb-2 sm:mb-3">Fotos da Barbearia</label>
            <div className="relative border-2 border-dashed border-border rounded-xl p-6 sm:p-8 text-center hover:border-primary/50 transition-colors cursor-pointer min-h-[160px] flex flex-col items-center justify-center">
              <input
                type="file"
                accept="image/png, image/jpeg"
                multiple
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  if (files.length === 0) return;
                  if ((settings?.photos?.length || 0) + files.length > 10) return toast.error("Máximo de 10 fotos no total");
                  
                  toast.loading(`Enviando ${files.length} fotos...`);
                  const { supabase } = await import('@/integrations/supabase/client');
                  const { data: authData } = await supabase.auth.getUser();
                  const tenantId = authData.user?.user_metadata?.tenant_id;
                  
                  if (!tenantId) return toast.error("Tenant ID não encontrado");

                  const newPhotos = [...(settings?.photos || [])];
                  let hasError = false;

                  for (const file of files) {
                    const fileExt = file.name.split('.').pop();
                    const fileName = `photo_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
                    const filePath = `${tenantId}/${fileName}`;
                    
                    const { error } = await supabase.storage.from('photos').upload(filePath, file);
                    if (error) {
                      hasError = true;
                      continue;
                    }
                    const { data: { publicUrl } } = supabase.storage.from('photos').getPublicUrl(filePath);
                    newPhotos.push(publicUrl);
                  }
                  
                  toast.dismiss();
                  if (hasError) toast.error("Algumas fotos falharam no upload");
                  else toast.success("Fotos e Carrossel atualizados!");
                  
                  updateSettings({ photos: newPhotos });
                }}
              />
              <Camera size={28} className="text-muted-foreground mb-2" />
              <p className="text-xs sm:text-sm text-muted-foreground">Adicionar fotos</p>
              <p className="text-xs text-muted-foreground mt-1">
                {settings?.photos?.length || 0}/10 fotos salvas
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Formas de Pagamento */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-4 sm:p-6">
        <h3 className="font-display text-base sm:text-lg font-semibold mb-4 sm:mb-6 flex items-center gap-2">
          <CreditCard size={20} className="text-primary" /> Formas de Pagamento
        </h3>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {payments.map((m, i) => (
            <button key={m.name} onClick={() => togglePayment(i)}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-lg border text-xs sm:text-sm transition-all min-h-0 ${m.enabled ? "bg-primary/10 border-primary/30 text-foreground" : "bg-secondary border-border text-muted-foreground"}`}>
              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center text-xs ${m.enabled ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30"}`}>
                {m.enabled && "✓"}
              </div>
              {m.name}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="flex justify-end pb-4">
        <button onClick={handleSave} className="flex items-center gap-2 px-5 sm:px-6 py-3 rounded-lg gold-gradient text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
          <Save size={18} /> Salvar Configurações
        </button>
      </div>
    </div>
  );
};

export default Configuracoes;
