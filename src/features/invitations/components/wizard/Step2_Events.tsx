"use client";

import React from "react";
import { useFormContext, useFieldArray, Controller } from "react-hook-form";
import {
  TextInput,
  Textarea,
  Select,
  Button,
  Stack,
  Group,
  Text,
  ActionIcon,
  Card,
  Badge,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { Plus, Trash2, GripVertical, CalendarDays, Clock, MapPin, Globe } from "lucide-react";
import type { SaveWizardInput } from "../../validation";

const TIMEZONE_OPTIONS = [
  { value: "WIB", label: "WIB — Waktu Indonesia Barat (UTC+7)" },
  { value: "WITA", label: "WITA — Waktu Indonesia Tengah (UTC+8)" },
  { value: "WIT", label: "WIT — Waktu Indonesia Timur (UTC+9)" },
];

const EMPTY_EVENT = {
  eventName: "",
  date: "",
  startTime: "",
  endTime: "",
  timezone: "WIB",
  placeName: "",
  address: "",
  mapsUrl: "",
};

export function Step2_Events() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<SaveWizardInput>();

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "events",
  });

  const [draggedIndex, setDraggedIndex] = React.useState<number | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = React.useState<number | null>(null);
  const [draggableId, setDraggableId] = React.useState<number | null>(null);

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
          Susunan Acara
        </Text>
        <Text size="sm" className="text-secondary">
          Tambahkan semua sesi acara (Akad Nikah, Resepsi, dll). Urutan dapat disesuaikan.
        </Text>
      </div>

      {/* Event Cards */}
      {fields.map((field, index) => {
        const eventErrors = errors.events?.[index];
        return (
          <Card
            key={field.id}
            withBorder
            radius="xl"
            p="lg"
            draggable={draggableId === index}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={() => handleDrop(index)}
            className={`border-slate-200 dark:border-neutral-700 bg-surface relative transition-all duration-200 ${
              draggedIndex === index ? "opacity-30" : ""
            } ${
              draggedOverIndex === index ? "border-[#7A8F81] border-dashed scale-[1.01] shadow-md" : ""
            }`}
          >
            {/* Card Header */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <GripVertical
                  size={16}
                  className="text-secondary cursor-grab active:cursor-grabbing"
                  onMouseDown={() => setDraggableId(index)}
                  onMouseUp={() => setDraggableId(null)}
                  onMouseLeave={() => setDraggableId(null)}
                />
                <Badge color="sage" variant="light" size="sm">
                  Acara {index + 1}
                </Badge>
              </div>
              <ActionIcon
                type="button"
                variant="subtle"
                color="red"
                size="sm"
                onClick={() => remove(index)}
                disabled={fields.length === 1}
                title="Hapus acara ini"
              >
                <Trash2 size={14} />
              </ActionIcon>
            </div>

            <Stack gap="md">
              {/* Event Name */}
              <TextInput
                {...register(`events.${index}.eventName`)}
                label="Nama Acara"
                placeholder="Akad Nikah / Resepsi / Pengajian"
                error={eventErrors?.eventName?.message}
                radius="md"
                withAsterisk
                styles={{ label: { fontWeight: 600, fontSize: "0.875rem" } }}
              />

              {/* Date + Time Row */}
              <Group grow align="flex-start" gap="sm">
                <Controller
                  name={`events.${index}.date`}
                  control={control}
                  render={({ field: f }) => (
                    <DateInput
                      label="Tanggal"
                      placeholder="Pilih tanggal"
                      leftSection={<CalendarDays size={16} className="text-[#7A8F81]" />}
                      // Convert ISO string ↔ Date object
                      value={f.value ? new Date(f.value) : null}
                      onChange={(d) => f.onChange(d ? d.toString().split("T")[0] : "")}
                      error={eventErrors?.date?.message}
                      radius="md"
                      withAsterisk
                      styles={{ label: { fontWeight: 600, fontSize: "0.875rem" } }}
                    />
                  )}
                />
                <TextInput
                  {...register(`events.${index}.startTime`)}
                  label="Mulai"
                  placeholder="09:00"
                  leftSection={<Clock size={16} className="text-[#7A8F81]" />}
                  error={eventErrors?.startTime?.message}
                  radius="md"
                  withAsterisk
                  styles={{ label: { fontWeight: 600, fontSize: "0.875rem" } }}
                  maxLength={5}
                />
                <TextInput
                  {...register(`events.${index}.endTime`)}
                  label="Selesai"
                  placeholder="12:00 atau Selesai"
                  leftSection={<Clock size={16} className="text-secondary" />}
                  error={eventErrors?.endTime?.message}
                  radius="md"
                  styles={{ label: { fontWeight: 600, fontSize: "0.875rem" } }}
                  maxLength={20}
                />
              </Group>

              {/* Timezone */}
              <Controller
                name={`events.${index}.timezone`}
                control={control}
                render={({ field: f }) => (
                  <Select
                    label="Zona Waktu"
                    data={TIMEZONE_OPTIONS}
                    value={f.value ?? "WIB"}
                    onChange={(val) => f.onChange(val ?? "WIB")}
                    error={eventErrors?.timezone?.message}
                    radius="md"
                    leftSection={<Globe size={16} className="text-[#7A8F81]" />}
                    styles={{ label: { fontWeight: 600, fontSize: "0.875rem" } }}
                  />
                )}
              />

              {/* Place */}
              <TextInput
                {...register(`events.${index}.placeName`)}
                label="Nama Tempat"
                placeholder="Gedung Sumber Sari, Masjid Al-Ikhlas..."
                leftSection={<MapPin size={16} className="text-[#7A8F81]" />}
                error={eventErrors?.placeName?.message}
                radius="md"
                withAsterisk
                styles={{ label: { fontWeight: 600, fontSize: "0.875rem" } }}
              />

              {/* Address */}
              <Textarea
                {...register(`events.${index}.address`)}
                label="Alamat Lengkap"
                placeholder="Jl. Kebon Jeruk No. 12, RT 01/RW 04, Kelurahan..."
                error={eventErrors?.address?.message}
                radius="md"
                minRows={2}
                autosize
                withAsterisk
                styles={{ label: { fontWeight: 600, fontSize: "0.875rem" } }}
              />

              {/* Maps URL */}
              <TextInput
                {...register(`events.${index}.mapsUrl`)}
                label="Link Google Maps (opsional)"
                placeholder="https://maps.google.com/..."
                error={eventErrors?.mapsUrl?.message}
                radius="md"
                styles={{ label: { fontWeight: 600, fontSize: "0.875rem" } }}
              />
            </Stack>
          </Card>
        );
      })}

      {/* Add Event Button */}
      <Button
        type="button"
        variant="dashed"
        color="sage"
        radius="xl"
        leftSection={<Plus size={16} />}
        onClick={() => append(EMPTY_EVENT)}
        disabled={fields.length >= 10}
        className="border-[#7A8F81]/40 text-[#7A8F81] hover:bg-[#7A8F81]/5 font-semibold"
        fullWidth
      >
        Tambah Acara
      </Button>

      {errors.events?.root?.message && (
        <Text c="red" size="xs">
          {errors.events.root.message}
        </Text>
      )}
    </Stack>
  );
}
