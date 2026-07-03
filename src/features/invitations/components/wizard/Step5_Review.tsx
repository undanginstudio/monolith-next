"use client";

import React from "react";
import { useFormContext } from "react-hook-form";
import { Stack, Text, Group, Badge, Divider, ThemeIcon } from "@mantine/core";
import {
  CheckCircle,
  Music,
  CalendarDays,
  MapPin,
  Image,
  Clock,
  Users,
  Video,
} from "lucide-react";
import type { SaveWizardInput } from "../../validation";

export function Step5_Review() {
  const { watch } = useFormContext<SaveWizardInput>();
  const values = watch();

  const formatDate = (d: string) => {
    if (!d) return "—";
    try {
      return new Date(d + "T00:00:00").toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return d;
    }
  };

  return (
    <Stack gap="lg">
      <div>
        <Text fw={700} size="lg" className="text-[#1E2522] dark:text-slate-100 mb-1">
          Tinjauan Akhir
        </Text>
        <Text size="sm" className="text-secondary">
          Periksa kembali semua data sebelum menyimpan. Setelah disimpan, konten dapat diedit kembali kapan saja.
        </Text>
      </div>

      {/* ── SECTION 1: Core Info ── */}
      <ReviewSection icon={<CheckCircle size={18} />} title="Informasi Undangan">
        <ReviewRow label="Judul Undangan" value={values.title || "—"} />
        <ReviewRow
          label="Musik Latar"
          value={values.musicUrl || "Tanpa Musik"}
          mono
          dimmed={!values.musicUrl}
        />
      </ReviewSection>

      {/* ── SECTION 2: Events ── */}
      <ReviewSection icon={<CalendarDays size={18} />} title={`Acara (${values.events?.length ?? 0})`}>
        {values.events?.length === 0 ? (
          <Text size="sm" c="red">Minimal 1 acara harus diisi.</Text>
        ) : (
          values.events?.map((event, i) => (
            <div key={i} className="p-3 rounded-lg border border-slate-100 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/30">
              <Group justify="space-between" mb="xs">
                <Text fw={700} size="sm" className="text-[#1E2522] dark:text-slate-200">
                  {event.eventName || `Acara ${i + 1}`}
                </Text>
                <Badge variant="light" color="sage" size="xs">
                  {event.timezone || "WIB"}
                </Badge>
              </Group>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <span className="text-secondary">📅 {formatDate(event.date)}</span>
                <span className="text-secondary">
                  🕐 {event.startTime || "—"}{event.endTime ? ` – ${event.endTime}` : ""}
                </span>
                <span className="text-secondary col-span-2">📍 {event.placeName}, {event.address || "—"}</span>
                {event.mapsUrl && (
                  <span className="text-[#7A8F81] col-span-2 truncate">
                    🗺️ {event.mapsUrl}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </ReviewSection>

      {/* ── SECTION 3: Details ── */}
      <ReviewSection icon={<Users size={18} />} title="Detail Subjek & Acara">
        {(!values.details || 
          (!values.details.groomName && 
           !values.details.groomNickname &&
           !values.details.groomFather &&
           !values.details.groomMother &&
           !values.details.groomInstagram &&
           !values.details.brideName && 
           !values.details.brideNickname &&
           !values.details.brideFather &&
           !values.details.brideMother &&
           !values.details.brideInstagram &&
           !values.details.hostName && 
           !values.details.childName &&
           (!values.details.paymentMethods || values.details.paymentMethods.length === 0))) ? (
          <Text size="sm" className="text-secondary italic">
            Tidak ada detail subjek yang diisi.
          </Text>
        ) : (
          <Stack gap="md">
            {/* Mempelai Pria */}
            {(values.details.groomName || values.details.groomNickname || values.details.groomFather || values.details.groomMother) && (
              <div className="p-3 rounded-lg border border-slate-100 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/30">
                <Text fw={700} size="sm" className="text-[#1E2522] dark:text-slate-200 mb-2">🤵 Mempelai Pria</Text>
                <ReviewRow label="Nama Lengkap" value={values.details.groomName || "—"} />
                <ReviewRow label="Nama Panggilan" value={values.details.groomNickname || "—"} />
                <ReviewRow label="Ayah & Ibu" value={values.details.groomFather && values.details.groomMother ? `${values.details.groomFather} & ${values.details.groomMother}` : values.details.groomFather || values.details.groomMother || "—"} />
                <ReviewRow label="Instagram" value={values.details.groomInstagram ? `@${values.details.groomInstagram}` : "—"} />
              </div>
            )}

            {/* Mempelai Wanita */}
            {(values.details.brideName || values.details.brideNickname || values.details.brideFather || values.details.brideMother) && (
              <div className="p-3 rounded-lg border border-slate-100 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/30">
                <Text fw={700} size="sm" className="text-[#1E2522] dark:text-slate-200 mb-2">👰 Mempelai Wanita</Text>
                <ReviewRow label="Nama Lengkap" value={values.details.brideName || "—"} />
                <ReviewRow label="Nama Panggilan" value={values.details.brideNickname || "—"} />
                <ReviewRow label="Ayah & Ibu" value={values.details.brideFather && values.details.brideMother ? `${values.details.brideFather} & ${values.details.brideMother}` : values.details.brideFather || values.details.brideMother || "—"} />
                <ReviewRow label="Instagram" value={values.details.brideInstagram ? `@${values.details.brideInstagram}` : "—"} />
              </div>
            )}

            {/* Non-Pernikahan */}
            {(values.details.hostName || values.details.childName) && (
              <div className="p-3 rounded-lg border border-slate-100 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/30">
                <Text fw={700} size="sm" className="text-[#1E2522] dark:text-slate-200 mb-2">👦 Aqiqah / Khitanan</Text>
                <ReviewRow label="Shahibul Bait / Host" value={values.details.hostName || "—"} />
                <ReviewRow label="Nama Anak" value={values.details.childName || "—"} />
              </div>
            )}

            {/* Hadiah Digital */}
            {values.details.paymentMethods && values.details.paymentMethods.length > 0 && (
              <div className="p-3 rounded-lg border border-slate-100 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/30 space-y-4">
                <Text fw={700} size="sm" className="text-[#1E2522] dark:text-slate-200">🎁 Hadiah Digital / Gift</Text>
                {values.details.paymentMethods.map((pm, idx) => (
                  <div key={idx} className={`space-y-1 ${idx > 0 ? "border-t border-slate-100 dark:border-neutral-800 pt-3" : ""}`}>
                    <Text size="xs" fw={700} c="dimmed">Metode Pembayaran #{idx + 1}</Text>
                    <ReviewRow label="Bank / Wallet" value={pm.bankName || "—"} />
                    <ReviewRow label="No. Rekening" value={pm.bankAccountNumber || "—"} />
                    <ReviewRow label="Atas Nama" value={pm.bankAccountHolder || "—"} />
                  </div>
                ))}
              </div>
            )}
          </Stack>
        )}
      </ReviewSection>

      {/* ── SECTION 4: Gallery ── */}
      <ReviewSection icon={<Image size={18} />} title={`Galeri (${values.galleries?.length ?? 0} item)`}>
        {(!values.galleries || values.galleries.length === 0) ? (
          <Text size="sm" className="text-secondary italic">
            Tidak ada item galeri. (Opsional)
          </Text>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {values.galleries.map((g, i) => (
              <div
                key={i}
                className="text-xs p-2 rounded-lg border border-slate-100 dark:border-neutral-800 bg-surface flex flex-col justify-between min-h-[140px]"
              >
                <div>
                  <Badge size="xs" variant="dot" color={g.mediaType === "image" ? "green" : "blue"} mb={4}>
                    {g.mediaType === "image" ? "Gambar" : "Video"}
                  </Badge>
                  {g.mediaType === "image" && g.mediaUrl ? (
                    <div className="w-full h-24 rounded-md border border-slate-100 dark:border-neutral-800 overflow-hidden bg-slate-50 dark:bg-slate-900 flex items-center justify-center mb-1">
                      <img
                        src={g.mediaUrl}
                        alt={`Galeri #${i + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    </div>
                  ) : g.mediaType === "video_link" ? (
                    <div className="w-full h-24 rounded-md border border-slate-100 dark:border-neutral-800 bg-slate-100 dark:bg-neutral-800 flex items-center justify-center mb-1 text-slate-400">
                      <Video size={24} />
                    </div>
                  ) : null}
                </div>
                <Text size="xs" className="text-secondary font-mono truncate" title={g.mediaUrl}>
                  #{i + 1} {g.mediaUrl}
                </Text>
              </div>
            ))}
          </div>
        )}
      </ReviewSection>
    </Stack>
  );
}

// ── Helper sub-components ──

function ReviewSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-100 dark:border-neutral-800 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 dark:bg-neutral-900/50 border-b border-slate-100 dark:border-neutral-800">
        <span className="text-[#7A8F81]">{icon}</span>
        <Text fw={700} size="sm" className="text-[#1E2522] dark:text-slate-200">
          {title}
        </Text>
      </div>
      <div className="p-4">
        <Stack gap="sm">{children}</Stack>
      </div>
    </div>
  );
}

function ReviewRow({
  label,
  value,
  mono,
  dimmed,
}: {
  label: string;
  value: string;
  mono?: boolean;
  dimmed?: boolean;
}) {
  return (
    <div className="flex justify-between items-start gap-4 py-1">
      <Text size="sm" className="text-secondary shrink-0" style={{ minWidth: 140 }}>
        {label}
      </Text>
      <Text
        size="sm"
        fw={mono ? 400 : 600}
        className={`${mono ? "font-mono" : ""} ${dimmed ? "text-secondary italic" : "text-[#1E2522] dark:text-slate-200"} text-right truncate max-w-xs`}
      >
        {value}
      </Text>
    </div>
  );
}
