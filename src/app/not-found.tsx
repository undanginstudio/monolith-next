"use client";

import React from "react";
import Link from "next/link";
import { Home, ArrowRight, Search, Headphones } from "lucide-react";

export default function GlobalNotFound() {
  return (
    <div className="min-h-screen flex flex-col justify-between items-center p-4 md:p-8 bg-[#FDFDFD] dark:bg-[#121614] transition-colors duration-300">
      
      {/* ── MAIN CONTENT GRID ── */}
      <main className="w-full max-w-6xl my-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center py-6">
        
        {/* Left Column: Cute Illustration with CSS Text Overlay */}
        <div className="flex justify-center items-center w-full">
          <div className="relative w-full max-w-[420px] md:max-w-lg aspect-square rounded-[32px] overflow-hidden bg-[#F4F7F5] dark:bg-neutral-800/40 p-8 border border-slate-100 dark:border-neutral-800/50 flex flex-col justify-between">
            {/* Background Illustration */}
            <img
              src="/assets/404.png"
              alt="404 Illustration"
              className="absolute inset-0 w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal opacity-95 pointer-events-none select-none"
            />
          </div>
        </div>

        {/* Right Column: Error Info & Navigation Actions */}
        <div className="flex flex-col items-start text-left w-full">
          {/* Subtitle / Category */}
          <span className="text-xs font-bold text-[#7A8F81] tracking-widest uppercase">
            Error 404
          </span>

          {/* Heading */}
          <h1 className="text-3xl md:text-4xl font-bold text-[#1E2522] dark:text-slate-100 tracking-tight leading-tight mt-2 mb-3">
            Halaman tidak ditemukan
          </h1>

          {/* Description */}
          <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 leading-relaxed mb-6">
            Halaman yang kamu cari mungkin sudah dipindahkan, dihapus, atau alamatnya salah.
          </p>

          {/* Recommendation Box */}
          <div className="bg-[#F4F7F5] dark:bg-neutral-800/20 rounded-2xl p-5 md:p-6 border border-[#7A8F81]/10 dark:border-neutral-800/50 mb-6 w-full max-w-lg">
            <div className="flex items-center gap-2 font-bold text-sm text-[#1E2522] dark:text-slate-200 mb-3">
              <Search size={16} className="text-[#7A8F81]" />
              Coba periksa kembali:
            </div>
            
            <ul className="space-y-2.5">
              <li className="flex items-start gap-2.5 text-xs md:text-sm text-[#4D5C52] dark:text-slate-300">
                <span className="text-teal-600 font-bold">✓</span>
                <span>Pastikan URL sudah benar</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs md:text-sm text-[#4D5C52] dark:text-slate-300">
                <span className="text-teal-600 font-bold">✓</span>
                <span>Gunakan menu navigasi untuk menemukan halaman</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs md:text-sm text-[#4D5C52] dark:text-slate-300">
                <span className="text-teal-600 font-bold">✓</span>
                <span>Atau kembali ke halaman utama</span>
              </li>
            </ul>
          </div>

          {/* Home CTA Button */}
          <Link
            href="/"
            className="inline-flex items-center justify-between gap-6 bg-[#7A8F81] hover:bg-[#627668] text-white font-semibold py-3 px-5 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 w-full sm:w-auto cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Home size={16} />
              <span>Kembali ke Beranda</span>
            </div>
            <ArrowRight size={16} />
          </Link>
        </div>
      </main>

      {/* ── FOOTER ASSISTANCE BAR ── */}
      <footer className="w-full max-w-6xl bg-white dark:bg-[#1E2522]/40 backdrop-blur border border-slate-100 dark:border-neutral-900 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5 text-left w-full sm:w-auto">
          {/* Support Icon Circle */}
          <div className="w-11 h-11 bg-[#7A8F81]/10 rounded-full flex items-center justify-center shrink-0">
            <Headphones size={20} className="text-[#7A8F81]" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#1E2522] dark:text-slate-200">
              Butuh bantuan?
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Tim kami siap membantu jika kamu mengalami kendala.
            </div>
          </div>
        </div>

        {/* Contact CTA */}
        <Link
          href="https://wa.me/6281234567890" // Placeholder link or contact page
          target="_blank"
          className="border border-[#7A8F81] text-[#7A8F81] hover:bg-[#7A8F81] hover:text-white font-bold py-2.5 px-5 rounded-xl flex items-center gap-2 text-xs md:text-sm transition-all duration-300 group cursor-pointer w-full sm:w-auto justify-center"
        >
          Hubungi Kami
          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </footer>
    </div>
  );
}
