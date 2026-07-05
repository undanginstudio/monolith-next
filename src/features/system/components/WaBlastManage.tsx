"use client";

import React, { useState, useEffect } from "react";
import { 
  fetchWaBlastSimDataAction, 
  triggerWaBlastSimulationAction,
  seedSimulationGuestsAction,
  triggerRealWorkflowBlastAction
} from "@/features/system/actions/system.actions";
import { 
  IconCheck, 
  IconX, 
  IconServer,
  IconRefresh,
  IconUsers,
  IconSend
} from "@tabler/icons-react";

export default function WaBlastManage() {
  const [waStats, setWaStats] = useState<any>({ total: 0, pending: 0, sent: 0, failed: 0 });
  const [loading, setLoading] = useState<boolean>(false);
  const [notif, setNotif] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await fetchWaBlastSimDataAction();
      if (res.success) {
        setWaStats(res.data);
      }
    } catch {
      setNotif({ type: "error", msg: "Gagal memuat status WA Blast." });
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerWaBlastSim = async () => {
    setLoading(true);
    try {
      const res = await triggerWaBlastSimulationAction();
      if (res.success) {
        setNotif({ type: "success", msg: res.message || "Simulasi WA Blast selesai." });
        loadStats();
      } else {
        setNotif({ type: "error", msg: res.error || "Gagal menjalankan simulasi." });
      }
    } catch {
      setNotif({ type: "error", msg: "Terjadi kesalahan server." });
    } finally {
      setLoading(false);
    }
  };

  const handleSeedGuests = async () => {
    setLoading(true);
    try {
      const res = await seedSimulationGuestsAction();
      if (res.success) {
        setNotif({ type: "success", msg: res.message || "Tamu simulasi berhasil ditambahkan." });
        loadStats();
      } else {
        setNotif({ type: "error", msg: res.error || "Gagal menambahkan tamu simulasi." });
      }
    } catch {
      setNotif({ type: "error", msg: "Terjadi kesalahan server." });
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerRealWorkflow = async () => {
    setLoading(true);
    try {
      const res = await triggerRealWorkflowBlastAction();
      if (res.success) {
        setNotif({ type: "success", msg: res.message || "Upstash Workflow berhasil dipicu!" });
        loadStats();
      } else {
        setNotif({ type: "error", msg: res.error || "Gagal memicu QStash Workflow." });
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

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2522] dark:text-slate-100 tracking-tight mb-1">
            Monitoring & Antrean WA Blast
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Kelola pengiriman kampanye blast WA kepada para tamu undangan.
          </p>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={loadStats}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs md:text-sm font-semibold text-primary hover:bg-slate-50 dark:hover:bg-neutral-800/50 transition-colors"
          >
            <IconRefresh size={14} className={loading ? "animate-spin text-[#7A8F81]" : "text-[#7A8F81]"} />
            Refresh
          </button>
          <button 
            onClick={handleSeedGuests}
            disabled={loading}
            className="inline-flex items-center gap-1.5 border border-[#7A8F81] text-[#7A8F81] hover:bg-[#7A8F81]/5 font-semibold py-2.5 px-4 rounded-xl text-xs md:text-sm transition-all"
          >
            <IconUsers size={16} />
            Seed Tamu Simulasi
          </button>
          <button 
            onClick={handleTriggerWaBlastSim}
            disabled={waStats.pending === 0 || loading}
            className="inline-flex items-center gap-1.5 bg-[#7A8F81] hover:bg-[#627668] disabled:bg-gray-300 dark:disabled:bg-neutral-800 disabled:text-gray-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs md:text-sm shadow-sm transition-all"
            title="Ubah status di DB lokal secara acak instan"
          >
            <IconServer size={16} />
            Simulasi DB Lokal
          </button>
          <button 
            onClick={handleTriggerRealWorkflow}
            disabled={waStats.pending === 0 || loading}
            className="inline-flex items-center gap-1.5 bg-[#4f46e5] hover:bg-[#4338ca] disabled:bg-gray-300 dark:disabled:bg-neutral-800 disabled:text-gray-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs md:text-sm shadow-sm transition-all"
            title="Picu antrean riil melalui Upstash Workflow & QStash"
          >
            <IconSend size={16} />
            Kirim Real via QStash
          </button>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Antrean Total</span>
          <h3 className="text-3xl font-bold text-primary mt-2">{waStats.total}</h3>
        </div>
        <div className="p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm">
          <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">Pending</span>
          <h3 className="text-3xl font-bold text-amber-500 mt-2">{waStats.pending}</h3>
        </div>
        <div className="p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm">
          <span className="text-xs font-bold text-teal-500 uppercase tracking-wider">Sent (Sukses)</span>
          <h3 className="text-3xl font-bold text-teal-500 mt-2">{waStats.sent}</h3>
        </div>
        <div className="p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm">
          <span className="text-xs font-bold text-red-500 uppercase tracking-wider">Failed (Gagal)</span>
          <h3 className="text-3xl font-bold text-red-500 mt-2">{waStats.failed}</h3>
        </div>
      </div>

      <div className="p-6 rounded-2xl border border-dashed border-[#7A8F81]/20 bg-[#F4F7F5]/30 dark:bg-neutral-800/10 text-center">
        <h4 className="text-sm font-bold text-primary mb-1">Catatan Integrasi WA Blast</h4>
        <p className="text-xs text-secondary max-w-xl mx-auto leading-relaxed">
          Modul ini memantau status pengiriman broadcast berdasarkan tabel tamu undangan (`guests`) yang dikelola oleh Admin. Jika status antrean masih `pending`, gunakan tombol <strong>Simulasi Pengiriman</strong> untuk memproses antrean pesan secara acak guna memverifikasi alur kerja status.
        </p>
      </div>
    </div>
  );
}
