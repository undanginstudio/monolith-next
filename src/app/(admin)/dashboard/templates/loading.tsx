import React from "react";
import { Skeleton, SimpleGrid, Card, Group, Stack } from "@mantine/core";

/**
 * Route-level loading UI for /dashboard/templates
 * Mirrors the TemplateCatalogManage grid card structure.
 */
export default function TemplatesLoading() {
  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto p-4 md:p-8">
      {/* ── HEADER SKELETON ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-neutral-800/60 pb-5">
        <div className="flex flex-col gap-2">
          <Skeleton height={28} width={300} radius="sm" />
          <Skeleton height={14} width={460} radius="sm" />
        </div>
        <Group gap="sm">
          <Skeleton height={36} width={100} radius="md" />
          <Skeleton height={36} width={190} radius="md" />
        </Group>
      </div>

      {/* ── CARD GRID SKELETON ── */}
      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} withBorder radius="xl" p={0} className="overflow-hidden">
            {/* Thumbnail area */}
            <Skeleton height={180} radius="md" />

            {/* Card body */}
            <Stack gap="xs" p="md">
              {/* Badge (category/type label) */}
              <Skeleton height={20} width="40%" radius="sm" mt="sm" />
              {/* Template name */}
              <Skeleton height={24} width="80%" radius="sm" mt="xs" />
              {/* Template code */}
              <Skeleton height={14} width="50%" radius="sm" />

              {/* Action buttons row */}
              <Group gap="xs" mt="md">
                <Skeleton height={36} radius="sm" style={{ flex: 1 }} />
                <Skeleton height={36} width={36} radius="sm" />
              </Group>
            </Stack>
          </Card>
        ))}
      </SimpleGrid>
    </div>
  );
}
