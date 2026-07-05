import React from "react";
import { Skeleton, Stack, SimpleGrid, Group } from "@mantine/core";

/**
 * Route-level loading UI for /dashboard/payments
 * Mirrors the PaymentsLogManage table structure (7 columns).
 */
export default function PaymentsLoading() {
  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto p-4 md:p-8">
      {/* ── HEADER SKELETON ── */}
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <Skeleton height={28} width={320} radius="sm" />
          <Skeleton height={14} width={440} radius="sm" />
        </div>
        <Skeleton height={36} width={100} radius="xl" />
      </div>

      {/* ── TABLE SKELETON ── */}
      <div className="overflow-x-auto w-full p-6 rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-[#1E2522] shadow-sm">
        {/* Table header */}
        <div className="pb-3 mb-1 border-b border-slate-100 dark:border-neutral-800">
          <SimpleGrid cols={7} spacing="lg">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} height={12} radius="sm" width={`${55 + (i * 11) % 35}%`} />
            ))}
          </SimpleGrid>
        </div>

        {/* Table rows */}
        <Stack gap={0}>
          {Array.from({ length: 5 }).map((_, rowIdx) => (
            <div
              key={rowIdx}
              className="py-4 border-b border-slate-100 dark:border-neutral-800 last:border-b-0"
            >
              <SimpleGrid cols={7} spacing="lg">
                {/* No. Invoice — mono font, bold */}
                <Skeleton height={14} radius="sm" width={`${60 + (rowIdx * 7) % 25}%`} />
                {/* Nama Pengirim */}
                <Skeleton height={14} radius="sm" width={`${70 + (rowIdx * 5) % 20}%`} />
                {/* Bank Tujuan */}
                <Skeleton height={14} radius="sm" width={`${65 + (rowIdx * 9) % 25}%`} />
                {/* Jumlah Ditransfer */}
                <Skeleton height={14} radius="sm" width={`${75 + (rowIdx * 3) % 15}%`} />
                {/* Bukti Transfer — link */}
                <Skeleton height={14} radius="sm" width="80%" />
                {/* Status Order — badge */}
                <Skeleton height={22} radius="sm" width={`${60 + (rowIdx * 11) % 30}%`} />
                {/* Aksi button */}
                <div className="flex justify-end">
                  <Skeleton height={28} width={80} radius="lg" />
                </div>
              </SimpleGrid>
            </div>
          ))}
        </Stack>
      </div>
    </div>
  );
}
