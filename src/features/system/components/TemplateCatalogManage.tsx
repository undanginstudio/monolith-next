"use client";

import React, { useState, useEffect } from "react";
import { 
  fetchTemplatesCatalogAction, 
  createTemplateAction, 
  updateTemplateAction,
  toggleTemplateStatusAction,
  seedDefaultTemplatesAction
} from "@/features/system/actions/system.actions";
import { 
  TextInput, 
  Select, 
  Button, 
  Modal, 
  Group, 
  Badge,
  Switch,
  Text,
  SimpleGrid,
  Card,
  Skeleton,
  Stack,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { 
  IconPlus, 
  IconCheck, 
  IconX, 
  IconRefresh, 
  IconEdit, 
  IconEyeOff, 
  IconEye, 
  IconDatabase 
} from "@tabler/icons-react";
import { z } from "zod";

// Zod Schema Validation matches the form fields and database constraints
const TemplateValidationSchema = z.object({
  name: z.string().min(2, "Nama template minimal 2 karakter"),
  templateCode: z.string()
    .min(3, "Kode template minimal 3 karakter")
    .regex(/^[A-Z0-9-]+$/, "Kode harus berupa huruf kapital, angka, dan tanda hubung (-) saja (contoh: W-BASIC-01)"),
  category: z.enum(["basic", "premium"]),
  eventType: z.enum(["wedding", "engagement", "khitan", "aqiqah"]),
  thumbnailUrl: z.string().url("URL Gambar Thumbnail harus berupa link URL valid"),
  isActive: z.boolean().default(true),
});

export default function TemplateCatalogManage() {
  const [templatesList, setTemplatesList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [notif, setNotif] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Mantine Modal controls
  const [opened, { open, close }] = useDisclosure(false);
  const [editingTemplate, setEditingTemplate] = useState<any | null>(null);

  // Form Field States
  const [name, setName] = useState("");
  const [templateCode, setTemplateCode] = useState("");
  const [category, setCategory] = useState<"basic" | "premium">("basic");
  const [eventType, setEventType] = useState<"wedding" | "engagement" | "khitan" | "aqiqah">("wedding");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Form Field Validation Error States
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const res = await fetchTemplatesCatalogAction();
      if (res.success) {
        setTemplatesList(res.data || []);
      }
    } catch {
      setNotif({ type: "error", msg: "Gagal memuat katalog template." });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingTemplate(null);
    setName("");
    setTemplateCode("");
    setCategory("basic");
    setEventType("wedding");
    setThumbnailUrl("");
    setIsActive(true);
    setErrors({});
    open();
  };

  const handleOpenEditModal = (tpl: any) => {
    setEditingTemplate(tpl);
    setName(tpl.name);
    setTemplateCode(tpl.templateCode);
    setCategory(tpl.category);
    setEventType(tpl.eventType);
    setThumbnailUrl(tpl.thumbnailUrl || "");
    setIsActive(tpl.isActive);
    setErrors({});
    open();
  };

  const handleSeedTemplates = async () => {
    setLoading(true);
    try {
      const res = await seedDefaultTemplatesAction();
      if (res.success) {
        setNotif({ type: "success", msg: `Sukses seeding. ${res.count} template baru ditambahkan.` });
        loadTemplates();
      } else {
        setNotif({ type: "error", msg: res.error || "Gagal seeding template." });
      }
    } catch {
      setNotif({ type: "error", msg: "Terjadi kesalahan server." });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (tpl: any) => {
    setLoading(true);
    const newStatus = !tpl.isActive;
    try {
      const res = await toggleTemplateStatusAction(tpl.id, newStatus);
      if (res.success) {
        setNotif({ 
          type: "success", 
          msg: `Template ${tpl.name} berhasil ${newStatus ? "diaktifkan" : "dinonaktifkan"}.` 
        });
        loadTemplates();
      } else {
        setNotif({ type: "error", msg: res.error || "Gagal memperbarui status template." });
      }
    } catch {
      setNotif({ type: "error", msg: "Terjadi kesalahan server." });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const formData = {
      name,
      templateCode,
      category,
      eventType,
      thumbnailUrl,
      isActive,
    };

    // Zod validation on client
    const validation = TemplateValidationSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of validation.error.issues) {
        if (issue.path[0]) {
          fieldErrors[issue.path[0] as string] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      if (editingTemplate) {
        // Edit Mode
        const res = await updateTemplateAction(editingTemplate.id, formData);
        if (res.success) {
          setNotif({ type: "success", msg: "Template berhasil diperbarui." });
          close();
          loadTemplates();
        } else {
          setNotif({ type: "error", msg: res.error || "Gagal memperbarui template." });
        }
      } else {
        // Create Mode
        const res = await createTemplateAction(formData);
        if (res.success) {
          setNotif({ type: "success", msg: "Template baru berhasil terdaftar di katalog." });
          close();
          loadTemplates();
        } else {
          setNotif({ type: "error", msg: res.error || "Gagal mendaftarkan template." });
        }
      }
    } catch {
      setNotif({ type: "error", msg: "Terjadi kesalahan server." });
    } finally {
      setLoading(false);
    }
  };

  const getEventLabel = (type: string) => {
    switch (type) {
      case "wedding": return "Pernikahan";
      case "engagement": return "Lamaran";
      case "khitan": return "Khitanan";
      case "aqiqah": return "Aqiqah";
      default: return type;
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto p-4 md:p-8">
      {/* Toast Notification Alert */}
      {notif && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border transition-all duration-300 ${
          notif.type === "success" ? "bg-teal-50 border-teal-200 text-teal-800" : "bg-red-50 border-red-200 text-red-800"
        }`}>
          <div className="flex items-center gap-2 font-medium text-sm">
            {notif.type === "success" ? <IconCheck size={18} /> : <IconX size={18} />}
            <span>{notif.msg}</span>
          </div>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-neutral-800/60 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2522] dark:text-slate-100 tracking-tight mb-1">
            Katalog Template Undangan
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Kelola pilihan template digital yang tersedia bagi klien di catalog Undangin.studio.
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={loadTemplates}
            variant="default"
            radius="md"
            leftSection={<IconRefresh size={14} className={loading ? "animate-spin text-[#7A8F81]" : "text-[#7A8F81]"} />}
          >
            Refresh
          </Button>
          {templatesList.length === 0 && (
            <Button 
              onClick={handleSeedTemplates}
              variant="outline"
              color="#7A8F81"
              radius="md"
              leftSection={<IconDatabase size={16} />}
            >
              Seed Template Default
            </Button>
          )}
          <Button 
            onClick={handleOpenCreateModal}
            color="#7A8F81"
            radius="md"
            leftSection={<IconPlus size={16} />}
          >
            Daftarkan Template Baru
          </Button>
        </div>
      </div>

      {/* Grid View Catalog */}
      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
        {loading && templatesList.length === 0 ? (
          // ── SKELETON CARD GRID ─────────────────────────────────────────────
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={`skeleton-${i}`} withBorder radius="xl" p={0} className="overflow-hidden">
              {/* Thumbnail */}
              <Skeleton height={180} radius="md" />
              {/* Card body */}
              <Stack gap="xs" p="md">
                {/* Badge */}
                <Skeleton height={20} width="40%" radius="sm" mt="sm" />
                {/* Name */}
                <Skeleton height={24} width="80%" radius="sm" mt="xs" />
                {/* Code */}
                <Skeleton height={14} width="50%" radius="sm" />
                {/* Action buttons */}
                <Group gap="xs" mt="md">
                  <Skeleton height={36} radius="sm" style={{ flex: 1 }} />
                  <Skeleton height={36} width={36} radius="sm" />
                </Group>
              </Stack>
            </Card>
          ))
        ) : templatesList.length > 0 ? (
          templatesList.map((tpl) => (
            <div 
              key={tpl.id} 
              className={`rounded-2xl border bg-white dark:bg-[#1E2522] overflow-hidden shadow-sm flex flex-col justify-between transition-all hover:shadow-md ${
                tpl.isActive ? "border-slate-100 dark:border-neutral-800" : "border-red-100 opacity-65 dark:border-red-950/40"
              }`}
            >
              <div className="relative aspect-[4/3] w-full bg-slate-50 dark:bg-neutral-800/50">
                <img 
                  src={tpl.thumbnailUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=500"} 
                  alt={tpl.name}
                  className="w-full h-full object-cover"
                />
                
                {/* Category & Status badges */}
                <div className="absolute top-2 left-2 flex gap-1">
                  <Badge color={tpl.category === "premium" ? "amber" : "blue"} variant="filled" size="xs" radius="sm">
                    {tpl.category}
                  </Badge>
                  {!tpl.isActive && (
                    <Badge color="red" variant="filled" size="xs" radius="sm">
                      Non-Aktif
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="p-4 flex-grow flex flex-col justify-between gap-4">
                <div>
                  <Text size="xs" c="dimmed" fw={700} className="uppercase tracking-widest">
                    {getEventLabel(tpl.eventType)}
                  </Text>
                  <h4 className="text-sm font-bold text-[#1E2522] dark:text-slate-100 truncate mt-0.5 mb-1">
                    {tpl.name}
                  </h4>
                  <code className="text-xs text-[#7A8F81] font-bold font-mono">
                    {tpl.templateCode}
                  </code>
                </div>

                <div className="flex gap-2 border-t border-slate-50 dark:border-neutral-800/40 pt-3">
                  <Button 
                    onClick={() => handleOpenEditModal(tpl)}
                    variant="light"
                    color="#7A8F81"
                    size="xs"
                    radius="md"
                    className="flex-1"
                    leftSection={<IconEdit size={14} />}
                  >
                    Edit
                  </Button>
                  <Button 
                    onClick={() => handleToggleStatus(tpl)}
                    variant="outline"
                    color={tpl.isActive ? "red" : "teal"}
                    size="xs"
                    radius="md"
                    title={tpl.isActive ? "Non-aktifkan template" : "Aktifkan template"}
                    className="px-2"
                  >
                    {tpl.isActive ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                  </Button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center border border-dashed border-slate-200 dark:border-neutral-800 rounded-3xl text-secondary text-sm">
            Belum ada template terdaftar di katalog. Silakan klik "Seed Template Default" untuk mengisi contoh data.
          </div>
        )}
      </SimpleGrid>

      {/* CRUD Form Modal Input (Supports Create & Edit) */}
      <Modal 
        opened={opened} 
        onClose={close} 
        title={
          <span className="font-bold font-serif text-lg text-primary">
            {editingTemplate ? "Edit Template Undangan" : "Daftarkan Template Baru"}
          </span>
        }
        centered
        radius="xl"
        padding="xl"
        size="md"
        styles={{
          header: { borderBottom: "1px solid rgba(0,0,0,0.05)" },
          content: { boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)" }
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <TextInput 
            label="Nama Template"
            placeholder="Misal: Royal Emerald Wedding"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            radius="md"
          />

          <TextInput 
            label="Kode Template"
            placeholder="Contoh: W-BASIC-01 atau W-PREMIUM-01"
            required
            value={templateCode}
            onChange={(e) => setTemplateCode(e.target.value)}
            error={errors.templateCode}
            radius="md"
            description="Format harus berupa huruf besar, angka, dan tanda hubung (-) saja."
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Kategori Harga"
              data={[
                { value: "basic", label: "Basic (Ekonomis)" },
                { value: "premium", label: "Premium (Eksklusif)" },
              ]}
              value={category}
              onChange={(val) => setCategory(val as any)}
              required
              radius="md"
            />
            <Select
              label="Tipe Acara"
              data={[
                { value: "wedding", label: "Pernikahan" },
                { value: "engagement", label: "Lamaran" },
                { value: "khitan", label: "Khitanan" },
                { value: "aqiqah", label: "Aqiqah" },
              ]}
              value={eventType}
              onChange={(val) => setEventType(val as any)}
              required
              radius="md"
            />
          </div>

          <TextInput 
            label="URL Gambar Thumbnail"
            placeholder="https://images.unsplash.com/..."
            required
            value={thumbnailUrl}
            onChange={(e) => setThumbnailUrl(e.target.value)}
            error={errors.thumbnailUrl}
            radius="md"
          />

          <Switch
            label="Status Aktif (Tampilkan di pilihan katalog)"
            checked={isActive}
            onChange={(e) => setIsActive(e.currentTarget.checked)}
            color="#7A8F81"
            className="pt-2"
          />

          <Group justify="end" className="pt-4 border-t border-slate-50 dark:border-neutral-800/40">
            <Button variant="subtle" color="gray" onClick={close} radius="md">
              Batal
            </Button>
            <Button type="submit" color="#7A8F81" radius="md" loading={loading}>
              {editingTemplate ? "Simpan Perubahan" : "Daftarkan Template"}
            </Button>
          </Group>
        </form>
      </Modal>
    </div>
  );
}
