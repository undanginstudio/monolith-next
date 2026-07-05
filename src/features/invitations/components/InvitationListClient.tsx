"use client";

import React, { useState, useMemo } from "react";
import {
  Table,
  ActionIcon,
  Menu,
  Group,
  Text,
  ScrollArea,
  Button,
  Select,
  Avatar,
  Pagination,
  TextInput,
  Badge,
  Skeleton,
} from "@mantine/core";
import {
  MoreHorizontal,
  FileText,
  Filter,
  UploadCloud,
  ChevronLeft,
  ChevronRight,
  Search,
  Wand2,
  ExternalLink,
  Globe,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { publishInvitationAction, unpublishInvitationAction } from "../actions/publish.actions";
import { notifications } from "@mantine/notifications";

export interface InvitationListItem {
  id: string;
  slug: string;
  title: string;
  isPublished: boolean;
  clientName: string;
}

interface InvitationListClientProps {
  invitations: InvitationListItem[];
  userRole: string; // Used for RBAC on the frontend
}

export function InvitationListClient({ invitations, userRole }: InvitationListClientProps) {
  const router = useRouter();

  // Client-Side Mechanics States
  const [searchQuery, setSearchQuery] = useState("");
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  // Tracks publish/unpublish + router.refresh() cycle
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Reset refreshing indicator when new invitation data arrives from server
  React.useEffect(() => {
    setIsRefreshing(false);
  }, [invitations]);

  const handlePublish = async (invitationId: string) => {
    setPublishingId(invitationId);
    try {
      const result = await publishInvitationAction(invitationId);
      if (result.success) {
        notifications.show({
          title: "Berhasil Dipublikasikan",
          message: "Undangan kini dapat diakses oleh publik.",
          color: "teal",
        });
        setIsRefreshing(true);
      } else {
        notifications.show({
          title: "Gagal",
          message: result.error,
          color: "red",
        });
      }
    } catch (err) {
      notifications.show({
        title: "Error",
        message: "Terjadi kesalahan server.",
        color: "red",
      });
    } finally {
      setPublishingId(null);
    }
  };

  const handleUnpublish = async (invitationId: string) => {
    setPublishingId(invitationId);
    try {
      const result = await unpublishInvitationAction(invitationId);
      if (result.success) {
        notifications.show({
          title: "Publikasi Dibatalkan",
          message: "Undangan kini kembali berstatus Draft dan tidak dapat diakses publik.",
          color: "orange",
        });
        setIsRefreshing(true);
      } else {
        notifications.show({
          title: "Gagal",
          message: result.error,
          color: "red",
        });
      }
    } catch (err) {
      notifications.show({
        title: "Error",
        message: "Terjadi kesalahan server.",
        color: "red",
      });
    } finally {
      setPublishingId(null);
    }
  };

  // Derived Client-Side Data (Search, Pagination)
  const filteredInvitations = useMemo(() => {
    return invitations.filter((inv) => {
      const matchesSearch =
        searchQuery === "" ||
        inv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.slug.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesSearch;
    });
  }, [invitations, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredInvitations.length / limit));
  const currentPage = Math.min(page, totalPages); // Safeguard if limit drops total pages
  
  const paginatedInvitations = useMemo(() => {
    const startIndex = (currentPage - 1) * limit;
    return filteredInvitations.slice(startIndex, startIndex + limit);
  }, [filteredInvitations, currentPage, limit]);

  // Handlers for limits and pagination
  const handleLimitChange = (val: string | null) => {
    if (val) {
      setLimit(Number(val));
      setPage(1); // Reset to page 1 when limit changes
    }
  };

  const rows = paginatedInvitations.map((inv) => (
    <Table.Tr 
      key={inv.id}
      className="border-b border-slate-100 dark:border-neutral-800 transition-colors hover:bg-[#F4F7F5]/50 dark:hover:bg-neutral-800/30"
    >
      <Table.Td className="py-4">
        <Group gap="sm" wrap="nowrap">
          <Avatar 
            color="sage" 
            radius="md" 
            size="md"
            className="font-bold bg-[#7A8F81]/10 text-[#7A8F81] dark:bg-[#7A8F81]/20"
          >
            {inv.clientName.charAt(0).toUpperCase()}
          </Avatar>
          <Text size="sm" fw={700} className="text-[#1E2522] dark:text-slate-200 tracking-tight whitespace-nowrap">
            {inv.clientName}
          </Text>
        </Group>
      </Table.Td>
      <Table.Td>
        <Text size="sm" fw={600} className="text-[#1E2522] dark:text-slate-200 truncate max-w-[200px]">
          {inv.title}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text
          size="sm"
          component="a"
          href={`/u/${inv.slug}`}
          target="_blank"
          className="text-secondary hover:text-[#7A8F81] transition-colors whitespace-nowrap font-mono"
        >
          /u/{inv.slug}
        </Text>
      </Table.Td>
      <Table.Td>
        {inv.isPublished ? (
          <Badge color="teal" variant="light" size="sm" radius="md">
            Published
          </Badge>
        ) : (
          <Badge color="gray" variant="light" size="sm" radius="md">
            Draft
          </Badge>
        )}
      </Table.Td>
      <Table.Td align="right">
        <Menu shadow="md" width={200} position="bottom-end">
          <Menu.Target>
            <ActionIcon variant="subtle" color="gray" radius="md">
              <MoreHorizontal size={18} />
            </ActionIcon>
          </Menu.Target>

          <Menu.Dropdown>
            <Menu.Item
              leftSection={<Wand2 size={14} className="text-[#7A8F81]" />}
              onClick={() => router.push(`/dashboard/invitations/build/${inv.id}`)}
            >
              Edit Undangan
            </Menu.Item>

            <Menu.Divider />
            <Menu.Label>Aksi</Menu.Label>

            {inv.isPublished ? (
              <Menu.Item
                leftSection={<Globe size={14} className="text-amber-600" />}
                onClick={() => handleUnpublish(inv.id)}
                disabled={publishingId === inv.id}
              >
                {publishingId === inv.id ? "Memproses..." : "Batalkan Publikasi"}
              </Menu.Item>
            ) : (
              <Menu.Item
                leftSection={<Globe size={14} className="text-teal-600" />}
                onClick={() => handlePublish(inv.id)}
                disabled={publishingId === inv.id}
              >
                {publishingId === inv.id ? "Memproses..." : "Publish Undangan"}
              </Menu.Item>
            )}
            
            <Menu.Item
              leftSection={<ExternalLink size={14} className="text-blue-500" />}
              component="a"
              href={inv.isPublished ? `/u/${inv.slug}` : `/preview/${inv.slug}`}
              target="_blank"
            >
              {inv.isPublished ? "Lihat Live Website" : "Preview Website (Draft)"}
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <div className="w-full flex flex-col gap-6">
      {/* ── UNIFIED TOP ACTION BAR ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Side: Search Bar */}
        <TextInput
          placeholder="Cari nama klien, judul, atau slug..."
          leftSection={<Search size={16} className="text-secondary" />}
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.currentTarget.value);
            setPage(1);
          }}
          radius="md"
          size="sm"
          className="w-full lg:max-w-md grow"
          styles={{
            input: {
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
              transition: "border-color 0.2s ease",
            },
          }}
        />
        
        {/* Right Side: Controls Group */}
        <div className="flex flex-wrap items-center justify-end gap-3 w-full lg:w-auto">
          <Group gap="xs" wrap="nowrap" className="hidden sm:flex">
            <Text size="sm" className="text-secondary font-medium">Showing</Text>
            <Select
              data={["10", "20", "50"]}
              value={String(limit)}
              onChange={handleLimitChange}
              size="sm"
              radius="md"
              w={75}
              styles={{
                input: {
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                  color: "var(--color-primary)",
                  fontWeight: 600,
                },
              }}
            />
          </Group>

          <Button 
            variant="default" 
            size="sm" 
            radius="md"
            leftSection={<Filter size={16} />}
            className="border-border text-primary font-medium hover:bg-app transition-colors"
          >
            Filter
          </Button>

          <Button 
            variant="default" 
            size="sm" 
            radius="md"
            leftSection={<UploadCloud size={16} />}
            className="border-border text-primary font-medium hover:bg-app transition-colors"
          >
            Export
          </Button>
        </div>
      </div>

      {/* ── MAIN TABLE CONTAINER ── */}
      <div className="bg-surface rounded-[16px] shadow-xs border border-slate-100 dark:border-neutral-800 overflow-hidden flex flex-col">
        <ScrollArea>
          <Table verticalSpacing="sm" horizontalSpacing="xl" miw={800}>
            <Table.Thead className="border-b border-slate-100 dark:border-neutral-800">
              <Table.Tr>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4">Nama Klien</Table.Th>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4">Judul Undangan</Table.Th>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4">URL Slug</Table.Th>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4">Status</Table.Th>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4 text-right">Aksi</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {isRefreshing ? (
                // ── SKELETON ROWS (shown while router.refresh() is in-flight) ──
                Array.from({ length: 5 }).map((_, rowIdx) => (
                  <Table.Tr key={`skeleton-${rowIdx}`} className="border-b border-slate-100 dark:border-neutral-800">
                    <Table.Td className="py-4">
                      <Group gap="sm" wrap="nowrap">
                        <Skeleton height={36} width={36} radius="md" />
                        <Skeleton height={14} radius="sm" width={`${65 + (rowIdx * 7) % 25}%`} />
                      </Group>
                    </Table.Td>
                    <Table.Td><Skeleton height={14} radius="sm" width={`${70 + (rowIdx * 5) % 20}%`} /></Table.Td>
                    <Table.Td><Skeleton height={14} radius="sm" width={`${75 + (rowIdx * 9) % 15}%`} /></Table.Td>
                    <Table.Td><Skeleton height={24} radius="xl" width={`${60 + (rowIdx * 11) % 30}%`} /></Table.Td>
                    <Table.Td align="right"><Skeleton height={28} width={28} radius="md" className="ml-auto" /></Table.Td>
                  </Table.Tr>
                ))
              ) : rows.length > 0 ? (
                rows
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <div className="py-16 flex flex-col items-center justify-center text-secondary">
                      <FileText size={48} className="opacity-20 mb-3" />
                      <Text fw={500}>Belum ada undangan ditemukan.</Text>
                      {searchQuery ? (
                        <Text size="sm">Coba sesuaikan filter atau pencarian Anda.</Text>
                      ) : (
                        <Text size="sm">Undangan yang dibuat dari pesanan akan muncul di sini.</Text>
                      )}
                    </div>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </ScrollArea>
        
        {/* ── BOTTOM PAGINATION BAR ── */}
        <div className="p-4 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between">
          <Button 
            variant="subtle" 
            color="gray"
            leftSection={<ChevronLeft size={16} />}
            className="font-medium text-secondary hover:text-primary"
            radius="md"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          
          <Pagination 
            total={totalPages} 
            value={currentPage}
            onChange={setPage}
            color="sage" 
            radius="md" 
            size="sm"
            withControls={false}
            classNames={{
              control: "border-none font-semibold text-secondary data-[active]:bg-[#7A8F81] data-[active]:text-white",
            }}
          />

          <Button 
            variant="subtle" 
            color="gray"
            rightSection={<ChevronRight size={16} />}
            className="font-medium text-secondary hover:text-primary"
            radius="md"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
