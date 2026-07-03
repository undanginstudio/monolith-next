"use client";

import React, { useState } from "react";
import { useFormContext, useFieldArray, Controller } from "react-hook-form";
import {
  Button,
  Stack,
  Select,
  Text,
  ActionIcon,
  Group,
  Badge,
  TextInput,
} from "@mantine/core";
import { Plus, Trash2, ImageIcon, Video, GripVertical } from "lucide-react";
import type { SaveWizardInput } from "../../validation";

const MEDIA_TYPE_OPTIONS = [
  { value: "image", label: "Gambar / Foto" },
  { value: "video_link", label: "Link Video (YouTube, dsb.)" },
];

const EMPTY_GALLERY = {
  mediaType: "image" as const,
  mediaUrl: "https://placehold.co/800x600.jpg", // Placeholder URL for mock phase
  sortOrder: 0,
};

export function Step4_Gallery() {
  const {
    control,
    register,
    watch,
    formState: { errors },
  } = useFormContext<SaveWizardInput>();

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "galleries",
  });

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);
  const [draggableId, setDraggableId] = useState<number | null>(null);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDraggedOverIndex(index);
  };

  const handleDrop = (index: number) => {
    if (draggedIndex !== null && draggedIndex !== index) {
      move(draggedIndex, index);
    }
    setDraggedIndex(null);
    setDraggedOverIndex(null);
    setDraggableId(null);
  };

  const handleDragLeave = () => {
    setDraggedOverIndex(null);
  };

  return (
    <Stack gap="lg">
      <div>
        <Text fw={700} size="lg" className="text-[#1E2522] dark:text-slate-100 mb-1">
          Galeri Multimedia
        </Text>
        <Text size="sm" className="text-secondary">
          Tambahkan foto atau tautan video. Nomor urut menentukan tampilan pada undangan.
        </Text>
      </div>

      {/* Gallery Items */}
      {fields.length === 0 && (
        <div className="py-12 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 dark:border-neutral-700 text-secondary">
          <ImageIcon size={40} className="opacity-20 mb-2" />
          <Text size="sm" fw={500}>Belum ada item galeri</Text>
          <Text size="xs">Klik tombol di bawah untuk menambahkan foto atau video.</Text>
        </div>
      )}

      {fields.map((field, index) => {
        const galleryErrors = errors.galleries?.[index];
        const mediaTypeValue = field.mediaType;

        // Dynamic watch to retrieve mediaUrl for the live preview thumbnail!
        const mediaUrlWatch = watch(`galleries.${index}.mediaUrl`);

        return (
          <div
            key={field.id}
            draggable={draggableId === index}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={() => handleDrop(index)}
            className={`flex items-start gap-3 p-4 rounded-xl border border-slate-100 dark:border-neutral-800 bg-surface transition-all duration-200 ${
              draggedIndex === index ? "opacity-30" : ""
            } ${
              draggedOverIndex === index ? "border-[#7A8F81] border-dashed scale-[1.01] shadow-md" : ""
            }`}
          >
            {/* Sort Order Indicator */}
            <div className="flex flex-col items-center gap-2 pt-1 shrink-0">
              <GripVertical
                size={16}
                className="text-secondary cursor-grab active:cursor-grabbing"
                onMouseDown={() => setDraggableId(index)}
                onMouseUp={() => setDraggableId(null)}
                onMouseLeave={() => setDraggableId(null)}
              />
              <div className="w-6 h-6 rounded-md bg-[#7A8F81]/10 text-[#7A8F81] flex items-center justify-center text-xs font-bold">
                {index + 1}
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Media Type */}
              <Controller
                name={`galleries.${index}.mediaType`}
                control={control}
                render={({ field: f }) => (
                  <Select
                    label="Tipe Media"
                    data={MEDIA_TYPE_OPTIONS}
                    value={f.value}
                    onChange={(val) => f.onChange(val ?? "image")}
                    leftSection={
                      f.value === "image"
                        ? <ImageIcon size={14} className="text-[#7A8F81]" />
                        : <Video size={14} className="text-blue-500" />
                    }
                    error={galleryErrors?.mediaType?.message}
                    radius="md"
                    size="sm"
                    styles={{ label: { fontWeight: 600, fontSize: "0.8rem" } }}
                  />
                )}
              />

              {/* Media URL */}
              <div className="sm:col-span-2 flex gap-3 items-end">
                <div className="flex-1">
                  <TextInput
                    {...register(`galleries.${index}.mediaUrl`)}
                    label={mediaTypeValue === "image" ? "URL Gambar" : "URL Video"}
                    placeholder={
                      mediaTypeValue === "image"
                        ? "https://your-cdn.com/foto.jpg"
                        : "https://youtube.com/watch?v=..."
                    }
                    error={galleryErrors?.mediaUrl?.message}
                    radius="md"
                    size="sm"
                    styles={{ label: { fontWeight: 600, fontSize: "0.8rem" } }}
                  />
                </div>
                {mediaTypeValue === "image" && mediaUrlWatch && (
                  <div className="w-10 h-10 rounded-md border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0 flex items-center justify-center bg-slate-50">
                    <img
                      src={mediaUrlWatch}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Fallback on broken image link
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            <ActionIcon
              type="button"
              variant="subtle"
              color="red"
              size="sm"
              mt="xl"
              className="mt-6 shrink-0"
              onClick={() => remove(index)}
              title="Hapus item ini"
            >
              <Trash2 size={14} />
            </ActionIcon>
          </div>
        );
      })}

      {/* Add Gallery Item */}
      <Button
        type="button"
        variant="dashed"
        color="sage"
        radius="xl"
        leftSection={<Plus size={16} />}
        onClick={() =>
          append({ ...EMPTY_GALLERY, sortOrder: fields.length })
        }
        disabled={fields.length >= 30}
        className="border-[#7A8F81]/40 text-[#7A8F81] hover:bg-[#7A8F81]/5 font-semibold"
        fullWidth
      >
        Tambah Item Galeri
      </Button>

      {fields.length > 0 && (
        <Text size="xs" className="text-secondary text-center">
          {fields.length}/30 item galeri
        </Text>
      )}
    </Stack>
  );
}
