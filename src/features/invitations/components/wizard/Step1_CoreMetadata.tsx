"use client";

import React from "react";
import { useFormContext } from "react-hook-form";
import { TextInput, Stack, Text, Select, SegmentedControl } from "@mantine/core";
import { Tag, Link, Music, Copy, Check } from "lucide-react";
import type { SaveWizardInput } from "../../validation";
import { useState } from "react";

// Curated music track options (mock; replace with real API in production)
const MUSIC_TRACKS = [
  { value: "https://cdn.undangin.studio/music/romantic-piano.mp3", label: "Romantic Piano" },
  { value: "https://cdn.undangin.studio/music/classical-string.mp3", label: "Classical String" },
  { value: "https://cdn.undangin.studio/music/soft-acoustic.mp3", label: "Soft Acoustic Guitar" },
  { value: "https://cdn.undangin.studio/music/cinematic-love.mp3", label: "Cinematic Love" },
  { value: "", label: "Tanpa Musik" },
];

export function Step1_CoreMetadata({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const {
    register,
    formState: { errors },
    watch,
    setValue,
  } = useFormContext<SaveWizardInput>();

  const titleValue = watch("title") || "";
  const musicUrl = watch("musicUrl") || "";

  const isPreset = (url: string) => {
    return MUSIC_TRACKS.some((t) => t.value === url && url !== "");
  };

  const [musicSource, setMusicSource] = useState<"preset" | "custom">(
    musicUrl && !isPreset(musicUrl) ? "custom" : "preset"
  );

  return (
    <Stack gap="lg">
      <div>
        <Text fw={700} size="lg" className="text-[#1E2522] dark:text-slate-100 mb-1">
          Metadata Undangan
        </Text>
        <Text size="sm" className="text-secondary">
          Isi detail dasar undangan Anda. Informasi ini akan tampil di halaman pembuka.
        </Text>
      </div>

      {/* Invitation Title */}
      <TextInput
        {...register("title")}
        label="Judul Undangan"
        description="Berikan judul yang sesuai dengan momen spesial Anda."
        placeholder="The Wedding of Budi & Ani"
        leftSection={<Tag size={16} className="text-[#7A8F81]" />}
        rightSection={
          <Text size="xs" c="dimmed" mr="xs">
            {titleValue.length}/255
          </Text>
        }
        rightSectionWidth={60}
        error={errors.title?.message}
        radius="md"
        withAsterisk
        styles={{
          label: { fontWeight: 600, fontSize: "0.875rem" },
          input: {
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          },
        }}
      />

      {/* Background Music Option Toggle */}
      <Stack gap="xs">
        <Text fw={600} size="sm" className="text-[#1E2522] dark:text-slate-200">
          Musik Latar
        </Text>
        <SegmentedControl
          value={musicSource}
          onChange={(val: any) => {
            setMusicSource(val);
            if (val === "preset") {
              setValue("musicUrl", "");
            }
          }}
          data={[
            { label: "Pilih Track Pilihan", value: "preset" },
            { label: "Masukkan URL Kustom", value: "custom" },
          ]}
          radius="md"
          color="#7A8F81"
          fullWidth
        />
      </Stack>

      {musicSource === "preset" ? (
        <Select
          description="Pilih musik yang akan diputar otomatis saat tamu membuka undangan."
          placeholder="Pilih musik..."
          data={MUSIC_TRACKS}
          value={musicUrl}
          onChange={(val) => setValue("musicUrl", val ?? "")}
          leftSection={<Music size={16} className="text-[#7A8F81]" />}
          error={errors.musicUrl?.message}
          searchable
          clearable
          radius="md"
          styles={{
            input: {
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            },
          }}
        />
      ) : (
        <TextInput
          description="Masukkan URL link audio (ekstensi .mp3, .ogg, dll)."
          placeholder="https://example.com/audio/lagu-nikah.mp3"
          value={musicUrl}
          onChange={(e) => setValue("musicUrl", e.target.value)}
          leftSection={<Music size={16} className="text-[#7A8F81]" />}
          error={errors.musicUrl?.message}
          radius="md"
          styles={{
            input: {
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            },
          }}
        />
      )}

      {/* Preview URL */}
      <div className="flex items-center justify-between bg-[#7A8F81]/10 dark:bg-[#7A8F81]/5 p-3 rounded-lg border border-[#7A8F81]/20 mt-2">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 overflow-hidden">
          <Link size={14} className="text-[#7A8F81] flex-shrink-0" />
          <Text size="sm" className="font-mono truncate">
            undangin.studio/u/{slug || "[slug-akan-tampil-di-sini]"}
          </Text>
        </div>
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined") {
              navigator.clipboard.writeText(`undangin.studio/u/${slug}`);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }
          }}
          className="text-xs font-semibold text-[#7A8F81] hover:text-[#627668] bg-white dark:bg-[#1E2522] border border-[#7A8F81]/30 hover:border-[#7A8F81] px-3 py-1.5 rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
        >
          {copied ? (
            <>
              <Check size={12} className="text-teal-600" />
              Tersalin
            </>
          ) : (
            <>
              <Copy size={12} />
              Salin tautan
            </>
          )}
        </button>
      </div>
    </Stack>
  );
}
