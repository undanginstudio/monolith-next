"use client";

import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UpdateOrderSchema, type UpdateOrderInput } from "../validation";
import { updateOrderAction } from "../actions/order.actions";
import { fetchTemplatesCatalogAction } from "@/features/system/actions/system.actions";
import { 
  TextInput, 
  NumberInput, 
  Button, 
  Stack, 
  Select, 
  Alert, 
  Text, 
  Divider 
} from "@mantine/core";
import { AlertCircle, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Order } from "@/server/schema/orders";

interface EditOrderFormProps {
  order: Order;
  onSuccess: () => void;
}

export function EditOrderForm({ order, onSuccess }: EditOrderFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Real database templates catalog list
  const [dbTemplates, setDbTemplates] = useState<any[]>([]);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const res = await fetchTemplatesCatalogAction();
        if (res.success) {
          setDbTemplates(res.data || []);
        }
      } catch (err) {
        console.error("Gagal memuat katalog template:", err);
      }
    };
    loadTemplates();
  }, []);

  const templateOptions = dbTemplates.map((t) => ({
    value: t.id,
    label: `${t.templateCode} — ${t.name} (${t.category === "premium" ? "Premium" : "Basic"})`,
  }));

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateOrderInput>({
    resolver: zodResolver(UpdateOrderSchema),
    defaultValues: {
      id: order.id,
      clientName: order.clientName,
      clientWhatsapp: order.clientWhatsapp,
      orderType: order.orderType,
      totalPrice: Number(order.totalPrice),
      templateId: order.templateId || undefined,
      orderStatus: order.orderStatus,
    },
  });

  const onSubmit = async (values: UpdateOrderInput) => {
    setLoading(true);
    setError(null);

    try {
      const result = await updateOrderAction(values);
      if (result.success) {
        onSuccess();
        router.refresh();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("Gagal menyimpan perubahan data pesanan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="md">
        {error && (
          <Alert icon={<AlertCircle size={16} />} color="red" variant="light" radius="md">
            {error}
          </Alert>
        )}

        <Controller
          name="clientName"
          control={control}
          render={({ field }) => (
            <TextInput
              {...field}
              label="Nama Klien"
              placeholder="Contoh: Umar & Cindy"
              error={errors.clientName?.message}
              radius="md"
              withAsterisk
            />
          )}
        />

        <Controller
          name="clientWhatsapp"
          control={control}
          render={({ field }) => (
            <TextInput
              {...field}
              label="WhatsApp Klien"
              placeholder="08123456789"
              error={errors.clientWhatsapp?.message}
              radius="md"
              withAsterisk
            />
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="orderType"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Tipe Pesanan"
                data={[
                  { value: "digital_only", label: "Digital Only" },
                  { value: "digital_plus_physical", label: "Digital & Fisik" },
                ]}
                error={errors.orderType?.message}
                radius="md"
                withAsterisk
              />
            )}
          />

          <Controller
            name="orderStatus"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Status Pesanan"
                data={[
                  { value: "draft", label: "Draft" },
                  { value: "pending_payment", label: "Menunggu Pembayaran" },
                  { value: "payment_verified", label: "Pembayaran Terverifikasi" },
                  { value: "in_production", label: "Dalam Produksi" },
                  { value: "completed", label: "Selesai" },
                  { value: "cancelled", label: "Dibatalkan" },
                ]}
                error={errors.orderStatus?.message}
                radius="md"
                withAsterisk
              />
            )}
          />
        </div>

        <Controller
          name="totalPrice"
          control={control}
          render={({ field }) => (
            <NumberInput
              {...field}
              label="Total Tagihan"
              placeholder="0"
              prefix="Rp "
              thousandSeparator="."
              decimalSeparator=","
              error={errors.totalPrice?.message}
              radius="md"
              withAsterisk
            />
          )}
        />

        <Divider my="xs" label="Pilihan Template" labelPosition="center" />

        <Controller
          name="templateId"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              label="Template Undangan"
              placeholder="Pilih template desain dari katalog"
              data={templateOptions}
              error={errors.templateId?.message}
              radius="md"
              clearable
            />
          )}
        />

        <Button
          type="submit"
          loading={loading}
          fullWidth
          color="sage"
          className="mt-6 bg-[#7A8F81] hover:bg-[#627668] text-white font-semibold transition-colors"
          leftSection={<Save size={18} />}
          radius="md"
        >
          Simpan Perubahan
        </Button>
      </Stack>
    </form>
  );
}
