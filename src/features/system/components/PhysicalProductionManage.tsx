"use client";

import React, { useState, useEffect } from "react";
import { 
  fetchPhysicalOrdersAction, 
  updatePhysicalProductionStatusAction 
} from "@/features/system/actions/system.actions";
import { 
  IconCheck, 
  IconX, 
  IconEdit,
  IconRefresh
} from "@tabler/icons-react";

export default function PhysicalProductionManage() {
  const [physicalOrders, setPhysicalOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [notif, setNotif] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [editingPhysical, setEditingPhysical] = useState<any | null>(null);

  // Input states for Physical Order Edit
  const [vendorStatus, setVendorStatus] = useState<"desain" | "cetak" | "finishing" | "dikirim">("desain");
  const [trackingNumber, setTrackingNumber] = useState<string>("");

  useEffect(() => {
    loadPhysicalOrders();
  }, []);

  const loadPhysicalOrders = async () => {
    setLoading(true);
    try {
      const res = await fetchPhysicalOrdersAction();
      if (res.success) {
        setPhysicalOrders(res.data || []);
      }
    } catch {
      setNotif({ type: "error", msg: "Gagal memuat antrean cetak." });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePhysicalStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhysical) return;

    setLoading(true);
    try {
      const res = await updatePhysicalProductionStatusAction(editingPhysical.physicalDetailId, {
        vendorStatus,
        trackingNumber
      });

      if (res.success) {
        setNotif({ type: "success", msg: "Status produksi cetak berhasil diperbarui." });
        setEditingPhysical(null);
        loadPhysicalOrders();
      } else {
        setNotif({ type: "error", msg: res.error || "Gagal memperbarui status." });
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
            Antrean Undangan Cetak Fisik
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Kelola tahapan pengerjaan cetak undangan fisik dan input resi ekspedisi kurir.
          </p>
        </div>
        
        <button 
          onClick={loadPhysicalOrders}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs md:text-sm font-semibold text-primary hover:bg-slate-50 dark:hover:bg-neutral-800/50 transition-colors"
        >
          <IconRefresh size={14} className={loading ? "animate-spin text-[#7A8F81]" : "text-[#7A8F81]"} />
          Refresh
        </button>
      </div>

      {editingPhysical && (
        <div className="p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm max-w-lg">
          <h3 className="text-sm font-bold text-primary mb-4">
            Update Status Cetak: {editingPhysical.orderNumber}
          </h3>
          <form onSubmit={handleUpdatePhysicalStatus} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-secondary">Status Vendor</label>
                <select
                  value={vendorStatus}
                  onChange={(e) => setVendorStatus(e.target.value as any)}
                  className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                >
                  <option value="desain">Tahap Desain</option>
                  <option value="cetak">Proses Cetak</option>
                  <option value="finishing">Finishing & Packaging</option>
                  <option value="dikirim">Telah Dikirim / Selesai</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-secondary">Nomor Resi Kurir</label>
                <input 
                  type="text" 
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="JNE / J&T / Sicepat"
                  className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-50 dark:border-neutral-800">
              <button 
                type="button" 
                onClick={() => setEditingPhysical(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-secondary hover:bg-slate-50 dark:hover:bg-neutral-800/40 transition-colors"
              >
                Batal
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 bg-[#7A8F81] hover:bg-[#627668] text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-x-auto w-full p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm">
        <table className="w-full min-w-[600px] text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-neutral-900/50 border-b border-slate-100 dark:border-neutral-800">
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Invoice</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Klien</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Jumlah Cetak</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Alamat Kirim</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status Produksi</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Nomor Resi</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {physicalOrders.length > 0 ? (
              physicalOrders.map((ord) => (
                <tr key={ord.id} className="border-b border-slate-100 dark:border-neutral-800 hover:bg-slate-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-xs text-[#1E2522] dark:text-slate-200">{ord.orderNumber}</td>
                  <td className="py-4 px-4 font-semibold text-sm text-[#1E2522] dark:text-slate-200">{ord.clientName}</td>
                  <td className="py-4 px-4 text-xs text-primary">{ord.totalQuantity} Pcs</td>
                  <td className="py-4 px-4 text-xs text-secondary truncate max-w-[150px]" title={ord.shippingAddress}>
                    {ord.shippingAddress}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                      ord.vendorStatus === "dikirim" 
                        ? "bg-teal-50 text-teal-700 dark:bg-teal-950/20" 
                        : ord.vendorStatus === "finishing"
                        ? "bg-purple-50 text-purple-700"
                        : ord.vendorStatus === "cetak"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-blue-50 text-blue-700"
                    }`}>
                      {ord.vendorStatus}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-secondary">{ord.trackingNumber || "Belum diinput"}</td>
                  <td className="py-4 px-4 text-right">
                    <button 
                      onClick={() => {
                        setEditingPhysical(ord);
                        setVendorStatus(ord.vendorStatus);
                        setTrackingNumber(ord.trackingNumber || "");
                      }}
                      className="inline-flex items-center gap-1 text-[#7A8F81] hover:text-[#627668] font-bold text-xs"
                    >
                      <IconEdit size={14} />
                      Update
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-12 text-center text-secondary text-sm">
                  Tidak ada antrean cetak fisik ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
