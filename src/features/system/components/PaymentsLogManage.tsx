"use client";

import React, { useState, useEffect } from "react";
import { 
  fetchPaymentsLogAction, 
  verifyPaymentAction 
} from "@/features/system/actions/system.actions";
import { 
  IconCheck, 
  IconX,
  IconRefresh
} from "@tabler/icons-react";
import { Skeleton } from "@mantine/core";

export default function PaymentsLogManage() {
  const [paymentsLog, setPaymentsLog] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [notif, setNotif] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const res = await fetchPaymentsLogAction();
      if (res.success) {
        setPaymentsLog(res.data || []);
      }
    } catch {
      setNotif({ type: "error", msg: "Gagal memuat log pembayaran." });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async (paymentId: string, orderId: string) => {
    setLoading(true);
    try {
      const res = await verifyPaymentAction(paymentId, orderId);
      if (res.success) {
        setNotif({ type: "success", msg: "Pembayaran berhasil diverifikasi secara manual." });
        loadPayments();
      } else {
        setNotif({ type: "error", msg: res.error || "Gagal memverifikasi pembayaran." });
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
            Log Pembayaran & Audit Manual
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Daftar bukti transaksi transfer bank konvensional yang diunggah oleh klien.
          </p>
        </div>
        
        <button 
          onClick={loadPayments}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs md:text-sm font-semibold text-primary hover:bg-slate-50 dark:hover:bg-neutral-800/50 transition-colors"
        >
          <IconRefresh size={14} className={loading ? "animate-spin text-[#7A8F81]" : "text-[#7A8F81]"} />
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto w-full p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm">
        <table className="w-full min-w-[700px] text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-neutral-900/50 border-b border-slate-100 dark:border-neutral-800">
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">No. Invoice</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Nama Pengirim</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bank Tujuan</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Jumlah Ditransfer</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bukti Transfer</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status Order</th>
              <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              // ── SKELETON ROWS ─────────────────────────────────────────────
              Array.from({ length: 5 }).map((_, rowIdx) => (
                <tr key={`skeleton-${rowIdx}`} className="border-b border-slate-100 dark:border-neutral-800">
                  <td className="py-4 px-4"><Skeleton height={14} radius="sm" width={`${60 + (rowIdx * 7) % 25}%`} /></td>
                  <td className="py-4 px-4"><Skeleton height={14} radius="sm" width={`${70 + (rowIdx * 5) % 20}%`} /></td>
                  <td className="py-4 px-4"><Skeleton height={14} radius="sm" width={`${65 + (rowIdx * 9) % 25}%`} /></td>
                  <td className="py-4 px-4"><Skeleton height={14} radius="sm" width={`${75 + (rowIdx * 3) % 15}%`} /></td>
                  <td className="py-4 px-4"><Skeleton height={14} radius="sm" width="80%" /></td>
                  <td className="py-4 px-4"><Skeleton height={22} radius="sm" width={`${60 + (rowIdx * 11) % 30}%`} /></td>
                  <td className="py-4 px-4 text-right"><Skeleton height={28} width={80} radius="lg" className="ml-auto" /></td>
                </tr>
              ))
            ) : paymentsLog.length > 0 ? (
              paymentsLog.map((pay) => (
                <tr key={pay.id} className="border-b border-slate-100 dark:border-neutral-800 hover:bg-slate-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-xs text-[#1E2522] dark:text-slate-200">{pay.orderNumber}</td>
                  <td className="py-4 px-4 font-semibold text-sm text-[#1E2522] dark:text-slate-200">{pay.senderName}</td>
                  <td className="py-4 px-4 text-xs text-primary uppercase">{pay.bankDestination}</td>
                  <td className="py-4 px-4 text-xs text-[#7A8F81] font-bold">
                    Rp {Number(pay.amountPaid).toLocaleString("id-ID")}
                  </td>
                  <td className="py-4 px-4">
                    <a 
                      href={pay.receiptImageUrl} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-xs text-teal-600 hover:underline font-semibold"
                    >
                      Lihat Bukti Foto ↗
                    </a>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                      pay.orderStatus === "payment_verified" || pay.orderStatus === "completed"
                        ? "bg-teal-50 text-teal-700" 
                        : pay.orderStatus === "pending_payment"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-gray-50 text-gray-700"
                    }`}>
                      {pay.orderStatus}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    {pay.orderStatus === "pending_payment" ? (
                      <button 
                        onClick={() => handleVerifyPayment(pay.id, pay.orderId)}
                        className="inline-flex items-center gap-1 bg-[#7A8F81] hover:bg-[#627668] text-white font-bold py-1.5 px-3 rounded-lg text-xs transition-colors"
                      >
                        <IconCheck size={14} />
                        Verifikasi
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-teal-600 inline-flex items-center gap-1">
                        <IconCheck size={14} />
                        Verified
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-12 text-center text-secondary text-sm">
                  Belum ada bukti pembayaran masuk.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
