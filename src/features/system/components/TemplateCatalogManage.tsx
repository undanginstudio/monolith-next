"use client";

import React, { useState, useEffect } from "react";
import { 
  fetchTemplatesCatalogAction,
  createTemplateAction,
  seedDefaultTemplatesAction
} from "@/features/system/actions/system.actions";
import { 
  IconPlus,
  IconCheck,
  IconX,
  IconSettings,
  IconServer,
  IconRefresh
} from "@tabler/icons-react";

export default function TemplateCatalogManage() {
  const [templatesList, setTemplatesList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [notif, setNotif] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [showTemplateForm, setShowTemplateForm] = useState<boolean>(false);

  // Input states for Template Form
  const [tplCode, setTplCode] = useState<string>("");
  const [tplName, setTplName] = useState<string>("");
  const [tplCategory, setTplCategory] = useState<"basic" | "premium">("basic");
  const [tplEventType, setTplEventType] = useState<"wedding" | "engagement" | "khitan" | "aqiqah">("wedding");
  const [tplThumbnail, setTplThumbnail] = useState<string>("");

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

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplCode || !tplName || !tplThumbnail) {
      setNotif({ type: "error", msg: "Seluruh bidang form template wajib diisi." });
      return;
    }

    setLoading(true);
    try {
      const res = await createTemplateAction({
        templateCode: tplCode,
        name: tplName,
        category: tplCategory,
        eventType: tplEventType,
        thumbnailUrl: tplThumbnail,
        isActive: true
      });

      if (res.success) {
        setNotif({ type: "success", msg: "Template baru ditambahkan ke katalog." });
        setTplCode("");
        setTplName("");
        setTplThumbnail("");
        setShowTemplateForm(false);
        loadTemplates();
      } else {
        setNotif({ type: "error", msg: res.error || "Gagal membuat template." });
      }
    } catch {
      setNotif({ type: "error", msg: "Terjadi kesalahan server." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto p-4 md:p-8">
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

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2522] dark:text-slate-100 tracking-tight mb-1">
            Katalog Desain Undangan
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Kelola pilihan template digital yang tersedia bagi klien Undangin.studio.
          </p>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={loadTemplates}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs md:text-sm font-semibold text-primary hover:bg-slate-50 dark:hover:bg-neutral-800/50 transition-colors"
          >
            <IconRefresh size={14} className={loading ? "animate-spin text-[#7A8F81]" : "text-[#7A8F81]"} />
            Refresh
          </button>
          {templatesList.length === 0 && (
            <button 
              onClick={handleSeedTemplates}
              className="inline-flex items-center gap-1.5 border border-[#7A8F81] text-[#7A8F81] hover:bg-[#7A8F81]/5 font-semibold py-2.5 px-4 rounded-xl text-xs md:text-sm transition-all"
            >
              <IconServer size={16} />
              Seed Template Default
            </button>
          )}
          {!showTemplateForm && (
            <button 
              onClick={() => setShowTemplateForm(true)}
              className="inline-flex items-center gap-1.5 bg-[#7A8F81] hover:bg-[#627668] text-white font-semibold py-2.5 px-4 rounded-xl text-xs md:text-sm shadow-sm transition-all"
            >
              <IconPlus size={16} />
              Tambah Template
            </button>
          )}
        </div>
      </div>

      {showTemplateForm && (
        <div className="p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm max-w-xl">
          <h3 className="text-sm font-bold text-primary mb-4 flex items-center gap-1.5">
            <IconSettings size={16} className="text-[#7A8F81]" />
            Registrasi Desain Template Baru
          </h3>
          <form onSubmit={handleCreateTemplate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-secondary">Kode Desain</label>
                <input 
                  type="text" 
                  value={tplCode}
                  onChange={(e) => setTplCode(e.target.value)}
                  placeholder="Misal: W-PREMIUM-05"
                  className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-secondary">Nama Desain</label>
                <input 
                  type="text" 
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder="Royal Autumn Sage"
                  className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-secondary">Kategori Harga</label>
                <select
                  value={tplCategory}
                  onChange={(e) => setTplCategory(e.target.value as any)}
                  className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                >
                  <option value="basic">Basic (Ekonomis)</option>
                  <option value="premium">Premium (Eksklusif)</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-secondary">Tipe Acara</label>
                <select
                  value={tplEventType}
                  onChange={(e) => setTplEventType(e.target.value as any)}
                  className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                >
                  <option value="wedding">Pernikahan (Wedding)</option>
                  <option value="engagement">Lamaran (Engagement)</option>
                  <option value="khitan">Khitanan (Sirkumsisi)</option>
                  <option value="aqiqah">Aqiqah / Syukuran Bayi</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-secondary">URL Gambar Thumbnail</label>
              <input 
                type="url" 
                value={tplThumbnail}
                onChange={(e) => setTplThumbnail(e.target.value)}
                placeholder="https://domain.com/gambar-preview.jpg"
                className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-50 dark:border-neutral-800">
              <button 
                type="button" 
                onClick={() => setShowTemplateForm(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-secondary hover:bg-slate-50 dark:hover:bg-neutral-800/40 transition-colors"
              >
                Batal
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="px-4 py-2 bg-[#7A8F81] hover:bg-[#627668] text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
              >
                {loading ? "Menyimpan..." : "Tambah Katalog"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {templatesList.length > 0 ? (
          templatesList.map((tpl) => (
            <div key={tpl.id} className="rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] overflow-hidden shadow-sm flex flex-col justify-between">
              <div className="relative aspect-video w-full bg-slate-100 dark:bg-neutral-800">
                <img 
                  src={tpl.thumbnailUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=500"} 
                  alt={tpl.name}
                  className="w-full h-full object-cover"
                />
                <span className={`absolute top-2 right-2 px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                  tpl.category === "premium" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                }`}>
                  {tpl.category}
                </span>
              </div>
              <div className="p-4 flex-grow flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-bold text-gray-400 dark:text-slate-400 uppercase tracking-widest">{tpl.eventType}</div>
                  <h4 className="text-sm font-bold text-[#1E2522] dark:text-slate-100 truncate mt-0.5 mb-1">{tpl.name}</h4>
                  <code className="text-xs text-[#7A8F81] font-bold font-mono">{tpl.templateCode}</code>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-16 text-center border border-dashed border-slate-200 dark:border-neutral-800 rounded-3xl text-secondary text-sm">
            Belum ada template terdaftar. Silakan lakukan seed default template di atas.
          </div>
        )}
      </div>
    </div>
  );
}
