"use client";

import React, { useState, useEffect } from "react";
import { 
  fetchSystemUsersAction, 
  createSystemUserAction, 
  updateSystemUserAction
} from "@/features/system/actions/system.actions";
import { 
  IconPlus,
  IconEdit,
  IconCheck,
  IconX,
  IconSettings,
  IconRefresh
} from "@tabler/icons-react";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: "superadmin" | "admin" | "finance";
  isActive: boolean;
  createdAt: Date;
}

export default function SystemManagementClient({ initialUser }: { initialUser: any }) {
  // Data States
  const [usersList, setUsersList] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [notif, setNotif] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Form / Dialog States
  const [showUserForm, setShowUserForm] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);

  // Input states for Staff Account Form
  const [staffName, setStaffName] = useState<string>("");
  const [staffEmail, setStaffEmail] = useState<string>("");
  const [staffRole, setStaffRole] = useState<"superadmin" | "admin" | "finance">("admin");
  const [staffActive, setStaffActive] = useState<boolean>(true);
  const [staffPassword, setStaffPassword] = useState<string>("");

  // Auto-dismiss notification after 5 seconds
  useEffect(() => {
    if (notif) {
      const timer = setTimeout(() => setNotif(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notif]);

  // Load staff data on mount
  useEffect(() => {
    loadStaffList();
  }, []);

  const loadStaffList = async () => {
    setLoading(true);
    try {
      const res = await fetchSystemUsersAction();
      if (res.success) {
        setUsersList(res.data || []);
      }
    } catch {
      setNotif({ type: "error", msg: "Gagal memuat daftar staf." });
    } finally {
      setLoading(false);
    }
  };

  // Staff Account Save
  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffEmail) {
      setNotif({ type: "error", msg: "Nama dan Email wajib diisi." });
      return;
    }

    setLoading(true);
    try {
      if (editingUser) {
        // Edit flow
        const res = await updateSystemUserAction(editingUser.id, {
          name: staffName,
          email: staffEmail,
          role: staffRole,
          isActive: staffActive,
          password: staffPassword !== "" ? staffPassword : undefined
        });

        if (res.success) {
          setNotif({ type: "success", msg: "Akun staf berhasil diperbarui." });
          resetStaffForm();
          loadStaffList();
        } else {
          setNotif({ type: "error", msg: res.error || "Gagal memperbarui staf." });
        }
      } else {
        // Create flow
        if (!staffPassword) {
          setNotif({ type: "error", msg: "Password wajib diisi untuk akun baru." });
          setLoading(false);
          return;
        }

        const res = await createSystemUserAction({
          name: staffName,
          email: staffEmail,
          role: staffRole,
          isActive: staffActive,
          passwordHash: staffPassword
        });

        if (res.success) {
          setNotif({ type: "success", msg: "Akun staf baru berhasil didaftarkan." });
          resetStaffForm();
          loadStaffList();
        } else {
          setNotif({ type: "error", msg: res.error || "Gagal membuat akun staf." });
        }
      }
    } catch {
      setNotif({ type: "error", msg: "Terjadi kesalahan server." });
    } finally {
      setLoading(false);
    }
  };

  const resetStaffForm = () => {
    setStaffName("");
    setStaffEmail("");
    setStaffRole("admin");
    setStaffActive(true);
    setStaffPassword("");
    setEditingUser(null);
    setShowUserForm(false);
  };

  const triggerEditUser = (user: UserItem) => {
    setEditingUser(user);
    setStaffName(user.name);
    setStaffEmail(user.email);
    setStaffRole(user.role);
    setStaffActive(user.isActive);
    setStaffPassword(""); // Clear password field for security
    setShowUserForm(true);
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto p-4 md:p-8">
      {/* ── NOTIFICATION COMPONENT ── */}
      {notif && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border transition-all duration-300 ${
          notif.type === "success" 
            ? "bg-teal-50 border-teal-200 text-teal-800" 
            : "bg-red-50 border-red-200 text-red-800"
        }`}>
          <div className="flex items-center gap-2 font-medium text-sm">
            {notif.type === "success" ? <IconCheck size={18} /> : <IconX size={18} />}
            <span>{notif.msg}</span>
          </div>
        </div>
      )}

      {/* Title Area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2522] dark:text-slate-100 tracking-tight mb-1">
            Portal Staf & Manajemen Pengguna
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Kelola hak akses, status keaktifan, dan data staf administrator dashboard Undangin.studio.
          </p>
        </div>

        <button 
          onClick={loadStaffList}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs md:text-sm font-semibold text-primary hover:bg-slate-50 dark:hover:bg-neutral-800/50 transition-colors"
        >
          <IconRefresh size={14} className={loading ? "animate-spin text-[#7A8F81]" : "text-[#7A8F81]"} />
          Muat Ulang
        </button>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-[#1E2522] dark:text-slate-100">Daftar Staf Terdaftar</h2>
            <p className="text-xs text-gray-400 dark:text-slate-400">Total {usersList.length} staf terdaftar di database.</p>
          </div>
          {!showUserForm && (
            <button 
              onClick={() => { resetStaffForm(); setShowUserForm(true); }}
              className="inline-flex items-center gap-1.5 bg-[#7A8F81] hover:bg-[#627668] text-white font-semibold py-2.5 px-4 rounded-xl text-xs md:text-sm shadow-sm transition-all"
            >
              <IconPlus size={16} />
              Tambah Staf Baru
            </button>
          )}
        </div>

        {/* Form Create / Edit Staff */}
        {showUserForm && (
          <div className="p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm max-w-xl">
            <h3 className="text-sm font-bold text-primary mb-4 flex items-center gap-1.5">
              <IconSettings size={16} className="text-[#7A8F81]" />
              {editingUser ? `Edit Akun: ${editingUser.name}` : "Pendaftaran Akun Staf Baru"}
            </h3>
            <form onSubmit={handleSaveStaff} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-secondary">Nama Lengkap</label>
                  <input 
                    type="text" 
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="Masukkan nama"
                    className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-secondary">Alamat Email</label>
                  <input 
                    type="email" 
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="email@undangin.studio"
                    className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-secondary">Peran Akses (Role)</label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as any)}
                    className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                  >
                    <option value="admin">Admin Production</option>
                    <option value="finance">Finance</option>
                    <option value="superadmin">Super Admin</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-secondary">
                    {editingUser ? "Password Baru (Kosongkan jika tak diubah)" : "Password Akun"}
                  </label>
                  <input 
                    type="password" 
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    placeholder={editingUser ? "Reset password" : "Minimal 6 karakter"}
                    className="px-3 py-2 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm bg-surface text-primary"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="isActive"
                  checked={staffActive}
                  onChange={(e) => setStaffActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-200 text-[#7A8F81] focus:ring-[#7A8F81]"
                />
                <label htmlFor="isActive" className="text-xs font-semibold text-secondary select-none">
                  Akun Aktif
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-50 dark:border-neutral-800">
                <button 
                  type="button" 
                  onClick={resetStaffForm}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-secondary hover:bg-slate-50 dark:hover:bg-neutral-800/40 transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-4 py-2 bg-[#7A8F81] hover:bg-[#627668] text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
                >
                  {loading ? "Menyimpan..." : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Users Table */}
        <div className="overflow-x-auto w-full p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-neutral-900/50 border-b border-slate-100 dark:border-neutral-800">
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Nama Staf</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Peran (Role)</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {usersList.length > 0 ? (
                usersList.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 dark:border-neutral-800 hover:bg-slate-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                    <td className="py-4 px-4 font-semibold text-sm text-[#1E2522] dark:text-slate-200">{u.name}</td>
                    <td className="py-4 px-4 font-mono text-xs text-gray-500 dark:text-slate-400">{u.email}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        u.role === "superadmin" 
                          ? "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400" 
                          : u.role === "admin" 
                          ? "bg-[#7A8F81]/10 text-[#7A8F81] dark:bg-[#7A8F81]/20" 
                          : "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400"
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          u.isActive ? "bg-teal-500" : "bg-red-500"
                        }`} />
                        <span className="text-gray-700 dark:text-slate-300">{u.isActive ? "Aktif" : "Nonaktif"}</span>
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button 
                        onClick={() => triggerEditUser(u)}
                        className="inline-flex items-center gap-1 text-[#7A8F81] hover:text-[#627668] font-bold text-xs"
                      >
                        <IconEdit size={14} />
                        Ubah
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-secondary text-sm">
                    Staf tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
