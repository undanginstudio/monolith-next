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
  Drawer,
  Modal,
  Select,
  Avatar,
  Pagination,
  TextInput,
  Checkbox,
  Tabs,
  Stack,
  Skeleton,
} from "@mantine/core";
import {
  Plus,
  MoreHorizontal,
  CheckCircle,
  FileText,
  Trash,
  Filter,
  UploadCloud,
  ChevronLeft,
  ChevronRight,
  Search,
  Wand2,
  Edit,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { initializeInvitationAction } from "@/features/invitations/actions/wizard.actions";
import { CreateOrderForm } from "./CreateOrderForm";
import { VerifyPaymentForm } from "./VerifyPaymentForm";
import { EditOrderForm } from "./EditOrderForm";
import { updateOrderStatusAction } from "@/features/orders/actions/order.actions";
import type { Order } from "@/server/schema/orders";
import PhysicalProductionManage from "@/features/system/components/PhysicalProductionManage";

interface OrderListClientProps {
  orders: Order[];
  userRole: string; // Used for RBAC on the frontend
}

// Map database enums to UI labels
const statusLabels: Record<string, string> = {
  draft: "Draft",
  pending_payment: "Menunggu Pembayaran",
  payment_verified: "Pembayaran Terverifikasi",
  in_production: "Dalam Produksi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export function OrderListClient({ orders, userRole }: OrderListClientProps) {
  // Modal / Drawer States
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [buildingOrderId, setBuildingOrderId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const router = useRouter();

  // Client-Side Mechanics States
  const [searchQuery, setSearchQuery] = useState("");
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [activeStatuses, setActiveStatuses] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"orders" | "printing">("orders");
  // Tracks when a server action + router.refresh() cycle is in flight
  const [isRefreshing, setIsRefreshing] = useState(false);

  const canVerifyPayment = userRole === "superadmin" || userRole === "finance";

  // Reset refreshing indicator when new orders data arrives from server
  React.useEffect(() => {
    setIsRefreshing(false);
  }, [orders]);

  const handleVerifyClick = (orderId: string) => {
    setSelectedOrderId(orderId);
    setVerifyModalOpen(true);
  };

  const handleEditClick = (order: Order) => {
    setSelectedOrder(order);
    setEditModalOpen(true);
  };

  const handleCancelClick = (order: Order) => {
    setSelectedOrder(order);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedOrder) return;
    setCancelling(true);
    try {
      const res = await updateOrderStatusAction({
        orderId: selectedOrder.id,
        status: "cancelled",
      });
      if (res.success) {
        setCancelModalOpen(false);
        setIsRefreshing(true);
        router.refresh();
      } else {
        alert(`Gagal membatalkan pesanan: ${res.error}`);
      }
    } catch {
      alert("Terjadi kesalahan server saat membatalkan pesanan.");
    } finally {
      setCancelling(false);
    }
  };

  // BR-006: Only payment_verified or in_production orders can access the wizard
  const handleBuildInvitation = async (order: Order) => {
    setBuildingOrderId(order.id);
    try {
      // Try to initialize an invitation for this order (idempotent — fails gracefully if it already exists)
      const result = await initializeInvitationAction({
        orderId: order.id,
        // Generate a slug from client name, fallback to order number
        slug: order.clientName
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .trim()
          .replace(/\s+/g, "-")
          .substring(0, 80) || order.orderNumber.toLowerCase(),
      });

      if (result.success) {
        router.push(`/dashboard/invitations/build/${result.data.invitationId}`);
      } else {
        // If the invitation already exists, the error message won't contain an invitationId
        // But the existing invitation's ID is accessible via the invitations list page
        // Provide a clear hint to the admin
        alert(`Info: ${result.error}\n\nJika undangan sudah pernah dibuat, buka halaman Daftar Undangan untuk melanjutkan edit.`);
      }
    } catch {
      alert("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setBuildingOrderId(null);
    }
  };

  // Toggle filter statuses
  const toggleStatusFilter = (status: string) => {
    setActiveStatuses((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status]
    );
    setPage(1); // Reset to page 1 on filter change
  };

  // Derived Client-Side Data (Search, Filter, Pagination)
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // 1. Search Logic
      const matchesSearch =
        searchQuery === "" ||
        order.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase());

      // 2. Filter Logic
      const matchesStatus =
        activeStatuses.length === 0 || activeStatuses.includes(order.orderStatus);

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, activeStatuses]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / limit));
  const currentPage = Math.min(page, totalPages); // Safeguard if limit drops total pages
  
  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * limit;
    return filteredOrders.slice(startIndex, startIndex + limit);
  }, [filteredOrders, currentPage, limit]);

  // Handlers for limits and pagination
  const handleLimitChange = (val: string | null) => {
    if (val) {
      setLimit(Number(val));
      setPage(1); // Reset to page 1 when limit changes
    }
  };

  // Helper function to render the status badge with exact pastel styling requirements
  const renderStatusBadge = (status: string) => {
    const label = statusLabels[status] || status;
    
    // Switch statement for exact pastel tone mapping
    let bg = "";
    let text = "";

    switch (status) {
      case "draft":
        bg = "bg-gray-100 dark:bg-gray-900/50";
        text = "text-gray-600 dark:text-gray-300";
        break;
      case "pending_payment":
        bg = "bg-orange-50 dark:bg-orange-500/10";
        text = "text-orange-500 dark:text-orange-400";
        break;
      case "payment_verified":
        bg = "bg-blue-50 dark:bg-blue-500/10";
        text = "text-blue-500 dark:text-blue-400";
        break;
      case "in_production":
        bg = "bg-indigo-50 dark:bg-indigo-500/10";
        text = "text-indigo-500 dark:text-indigo-400";
        break;
      case "completed":
        bg = "bg-[#7A8F81]/10 dark:bg-[#7A8F81]/20";
        text = "text-[#7A8F81] dark:text-[#7A8F81]";
        break;
      case "cancelled":
        bg = "bg-red-50 dark:bg-red-500/10";
        text = "text-red-500 dark:text-red-400";
        break;
      default:
        bg = "bg-gray-100 dark:bg-gray-900/50";
        text = "text-gray-600 dark:text-gray-300";
    }

    return (
      <div className={`inline-flex px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide ${bg} ${text}`}>
        {label}
      </div>
    );
  };

  const rows = paginatedOrders.map((order) => (
    <Table.Tr 
      key={order.id}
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
            {order.clientName.charAt(0).toUpperCase()}
          </Avatar>
          <Text size="sm" fw={700} className="text-[#1E2522] dark:text-slate-200 tracking-tight whitespace-nowrap">
            {order.clientName}
          </Text>
        </Group>
      </Table.Td>
      <Table.Td>
        <Text size="xs" fw={500} className="text-secondary font-mono tracking-wider">
          #{order.orderNumber}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text size="sm" fw={600} className="text-[#1E2522] dark:text-slate-200">
          Rp {Number(order.totalPrice).toLocaleString("id-ID")}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text
          size="sm"
          component="a"
          href={`https://wa.me/${order.clientWhatsapp}`}
          target="_blank"
          className="text-secondary hover:text-[#7A8F81] transition-colors whitespace-nowrap"
        >
          {order.clientWhatsapp}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text size="sm" className="text-secondary whitespace-nowrap">
          {order.orderType === "digital_only" ? "Digital Only" : "Digital & Fisik"}
        </Text>
      </Table.Td>
      <Table.Td>
        {renderStatusBadge(order.orderStatus)}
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
              leftSection={<Edit size={14} />}
              onClick={() => handleEditClick(order)}
            >
              Detail Pesanan
            </Menu.Item>

            {order.orderStatus === "pending_payment" && canVerifyPayment && (
              <Menu.Item
                leftSection={<CheckCircle size={14} className="text-blue-500" />}
                onClick={() => handleVerifyClick(order.id)}
              >
                Verify Payment
              </Menu.Item>
            )}

            {/* BR-006: Only show wizard trigger for verified / in-production orders */}
            {(order.orderStatus === "payment_verified" || order.orderStatus === "in_production") && (
              <Menu.Item
                leftSection={
                  buildingOrderId === order.id
                    ? <span className="animate-spin inline-block w-[14px] h-[14px] border-2 border-[#7A8F81] border-t-transparent rounded-full" />
                    : <Wand2 size={14} className="text-[#7A8F81]" />
                }
                onClick={() => handleBuildInvitation(order)}
                disabled={buildingOrderId === order.id}
              >
                Mulai Build Undangan
              </Menu.Item>
            )}

            <Menu.Divider />
            <Menu.Item
              leftSection={<Trash size={14} />}
              color="red"
              disabled={order.orderStatus === "completed" || order.orderStatus === "cancelled"}
              onClick={() => handleCancelClick(order)}
            >
              Batalkan
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <div className="w-full flex flex-col gap-6">
      {/* ── TAB SELECTOR ── */}
      {(userRole === "superadmin" || userRole === "admin") && (
        <Tabs 
          value={activeTab} 
          onChange={(value) => setActiveTab(value as any)} 
          color="sage"
          styles={{
            tab: {
              fontWeight: 700,
              fontSize: "0.875rem",
              paddingTop: "0.75rem",
              paddingBottom: "0.75rem",
            }
          }}
          className="mb-2"
        >
          <Tabs.List className="border-b border-slate-100 dark:border-neutral-800">
            <Tabs.Tab value="orders">Semua Pesanan & Billing</Tabs.Tab>
            <Tabs.Tab value="printing">Antrean Produksi Cetak</Tabs.Tab>
          </Tabs.List>
        </Tabs>
      )}

      {activeTab === "printing" ? (
        <PhysicalProductionManage />
      ) : (
        <>
          {/* ── UNIFIED TOP ACTION BAR ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Side: Search Bar */}
        <TextInput
          placeholder="Cari nama klien atau nomor invoice..."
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

          <Menu shadow="md" width={240} closeOnItemClick={false} position="bottom-end">
            <Menu.Target>
              <Button 
                variant="default" 
                size="sm" 
                radius="md"
                leftSection={<Filter size={16} />}
                className="border-border text-primary font-medium hover:bg-app transition-colors"
              >
                Filter
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>Filter by Status</Menu.Label>
              {Object.entries(statusLabels).map(([key, label]) => (
                <Menu.Item key={key} onClick={() => toggleStatusFilter(key)}>
                  <Checkbox 
                    label={label} 
                    size="xs" 
                    color="sage"
                    checked={activeStatuses.includes(key)}
                    readOnly
                  />
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>

          <Button 
            variant="default" 
            size="sm" 
            radius="md"
            leftSection={<UploadCloud size={16} />}
            className="border-border text-primary font-medium hover:bg-app transition-colors"
          >
            Export
          </Button>

          <Button
            leftSection={<Plus size={16} strokeWidth={2.5} />}
            color="sage"
            size="sm"
            className="bg-[#7A8F81] hover:bg-[#627668] hover:scale-105 active:scale-95 text-white font-semibold transition-all shadow-sm"
            radius="md"
            onClick={() => setCreateDrawerOpen(true)}
          >
            Pasang Order Baru
          </Button>
        </div>
      </div>

      {/* ── MAIN TABLE CONTAINER ── */}
      <div className="bg-surface rounded-[16px] shadow-xs border border-slate-100 dark:border-neutral-800 overflow-hidden flex flex-col">
        <ScrollArea>
          <Table verticalSpacing="sm" horizontalSpacing="xl" miw={900}>
            <Table.Thead className="border-b border-slate-100 dark:border-neutral-800">
              <Table.Tr>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4">Nama Klien</Table.Th>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4">Nomor Invoice</Table.Th>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4">Harga Total</Table.Th>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4">WhatsApp</Table.Th>
                <Table.Th className="text-secondary font-semibold text-xs tracking-wide uppercase py-4">Tipe</Table.Th>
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
                    <Table.Td><Skeleton height={14} radius="sm" width={`${60 + (rowIdx * 9) % 25}%`} /></Table.Td>
                    <Table.Td><Skeleton height={14} radius="sm" width={`${70 + (rowIdx * 5) % 20}%`} /></Table.Td>
                    <Table.Td><Skeleton height={14} radius="sm" width={`${75 + (rowIdx * 3) % 15}%`} /></Table.Td>
                    <Table.Td><Skeleton height={14} radius="sm" width={`${65 + (rowIdx * 11) % 25}%`} /></Table.Td>
                    <Table.Td><Skeleton height={28} radius="xl" width={`${70 + (rowIdx * 4) % 20}%`} /></Table.Td>
                    <Table.Td align="right"><Skeleton height={28} width={28} radius="md" className="ml-auto" /></Table.Td>
                  </Table.Tr>
                ))
              ) : rows.length > 0 ? (
                rows
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={7}>
                    <div className="py-16 flex flex-col items-center justify-center text-secondary">
                      <FileText size={48} className="opacity-20 mb-3" />
                      <Text fw={500}>Belum ada pesanan ditemukan.</Text>
                      {searchQuery || activeStatuses.length > 0 ? (
                        <Text size="sm">Coba sesuaikan filter atau pencarian Anda.</Text>
                      ) : (
                        <Text size="sm">Pesanan baru akan muncul di sini.</Text>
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
      </>
      )}

      {/* ── MODALS & DRAWERS ── */}
      <Drawer
        opened={createDrawerOpen}
        onClose={() => setCreateDrawerOpen(false)}
        title={
          <Text fw={700} size="lg" className="text-primary tracking-tight">
            Pasang Order Baru
          </Text>
        }
        position="right"
        size="md"
        padding="xl"
      >
        <CreateOrderForm onSuccess={() => setCreateDrawerOpen(false)} />
      </Drawer>

      <Modal
        opened={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        title={
          <Text fw={700} size="lg" className="text-primary tracking-tight">
            Verifikasi Pembayaran
          </Text>
        }
        centered
        radius="md"
        padding="xl"
      >
        {selectedOrderId && (
          <VerifyPaymentForm
            orderId={selectedOrderId}
            onSuccess={() => setVerifyModalOpen(false)}
          />
        )}
      </Modal>

      <Modal
        opened={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={
          <Text fw={700} size="lg" className="text-primary tracking-tight font-serif">
            Ubah Data Pesanan Klien
          </Text>
        }
        centered
        radius="md"
        padding="xl"
      >
        {selectedOrder && (
          <EditOrderForm
            order={selectedOrder}
            onSuccess={() => {
              setEditModalOpen(false);
              setIsRefreshing(true);
              router.refresh();
            }}
          />
        )}
      </Modal>

      <Modal
        opened={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title={
          <Text fw={700} size="lg" className="text-red-600 tracking-tight font-serif">
            Konfirmasi Pembatalan Pesanan
          </Text>
        }
        centered
        radius="md"
        padding="xl"
      >
        <Stack gap="md">
          <Text size="sm" className="text-slate-600 dark:text-slate-300">
            Apakah Anda yakin ingin membatalkan pesanan untuk klien{" "}
            <span className="font-bold text-slate-800 dark:text-white">
              {selectedOrder?.clientName}
            </span>{" "}
            (Invoice: <span className="font-mono text-red-500 font-semibold">#{selectedOrder?.orderNumber}</span>)?
          </Text>

          <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-800 dark:text-red-400 font-medium">
            ⚠️ Perhatian: Aksi ini tidak dapat dibatalkan atau dikembalikan setelah dikonfirmasi. 
            Semua proses produksi undangan digital maupun fisik akan dihentikan sepenuhnya.
          </div>

          <Group justify="end" className="pt-2">
            <Button variant="subtle" color="gray" onClick={() => setCancelModalOpen(false)}>
              Batal
            </Button>
            <Button 
              color="red" 
              onClick={handleConfirmCancel}
              loading={cancelling}
              radius="md"
            >
              Ya, Batalkan Pesanan
            </Button>
          </Group>
        </Stack>
      </Modal>
    </div>
  );
}
