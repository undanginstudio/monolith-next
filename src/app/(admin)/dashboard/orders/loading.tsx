import React from "react";
import { Skeleton, Stack, SimpleGrid, Group } from "@mantine/core";

/**
 * Route-level loading UI for /dashboard/orders
 * Rendered instantly by Next.js App Router while the server component streams.
 */
export default function OrdersLoading() {
  return (
    <div className="w-full flex flex-col gap-6">
      {/* ── TOP ACTION BAR SKELETON ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <Skeleton height={36} radius="md" className="w-full lg:max-w-md" />
        <Group gap="xs" wrap="nowrap">
          <Skeleton height={36} width={90} radius="md" />
          <Skeleton height={36} width={80} radius="md" />
          <Skeleton height={36} width={80} radius="md" />
          <Skeleton height={36} width={148} radius="md" />
        </Group>
      </div>

      {/* ── TABLE CONTAINER SKELETON ── */}
      <div className="bg-white dark:bg-[#1E2522] rounded-[16px] border border-slate-100 dark:border-neutral-800 overflow-hidden flex flex-col">
        {/* Table header */}
        <div className="px-8 py-4 border-b border-slate-100 dark:border-neutral-800">
          <SimpleGrid cols={7} spacing="xl">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} height={12} radius="sm" width={`${60 + Math.floor((i * 13) % 30)}%`} />
            ))}
          </SimpleGrid>
        </div>

        {/* Table rows */}
        <Stack gap={0}>
          {Array.from({ length: 5 }).map((_, rowIdx) => (
            <div
              key={rowIdx}
              className="px-8 py-4 border-b border-slate-100 dark:border-neutral-800 last:border-b-0"
            >
              <SimpleGrid cols={7} spacing="xl">
                {/* Nama Klien — avatar + text */}
                <Group gap="sm" wrap="nowrap">
                  <Skeleton height={36} width={36} radius="md" />
                  <Skeleton height={14} radius="sm" width="70%" />
                </Group>
                {/* Nomor Invoice */}
                <Skeleton height={14} radius="sm" width={`${65 + (rowIdx * 7) % 25}%`} />
                {/* Harga Total */}
                <Skeleton height={14} radius="sm" width={`${70 + (rowIdx * 5) % 20}%`} />
                {/* WhatsApp */}
                <Skeleton height={14} radius="sm" width={`${75 + (rowIdx * 3) % 15}%`} />
                {/* Tipe */}
                <Skeleton height={14} radius="sm" width={`${60 + (rowIdx * 9) % 30}%`} />
                {/* Status badge */}
                <Skeleton height={28} radius="xl" width={`${70 + (rowIdx * 4) % 20}%`} />
                {/* Actions */}
                <div className="flex justify-end">
                  <Skeleton height={28} width={28} radius="md" />
                </div>
              </SimpleGrid>
            </div>
          ))}
        </Stack>

        {/* Pagination bar */}
        <div className="p-4 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between">
          <Skeleton height={32} width={100} radius="md" />
          <Group gap="xs">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} height={28} width={28} radius="md" />
            ))}
          </Group>
          <Skeleton height={32} width={80} radius="md" />
        </div>
      </div>
    </div>
  );
}
