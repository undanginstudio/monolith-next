"use client";

import React, { useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateOrderSchema, type CreateOrderInput } from "../validation";
import { createOrderAction } from "../actions/order.actions";
import { TextInput, NumberInput, Button, Stack, Select, Alert, SimpleGrid, Card, Text, Group, Divider } from "@mantine/core";
import { AlertCircle, PlusCircle } from "lucide-react";
import { useRouter } from "next/navigation";

interface CreateOrderFormProps {
  onSuccess: () => void;
}

// Dummy Template Data
const DUMMY_TEMPLATES = [
  { id: "11111111-1111-4111-8111-111111111111", name: "W-PREMIUM-01", event: "Pernikahan", category: "Premium" },
  { id: "22222222-2222-4222-8222-222222222222", name: "W-PREMIUM-02", event: "Pernikahan", category: "Premium" },
  { id: "33333333-3333-4333-8333-333333333333", name: "W-BASIC-01", event: "Pernikahan", category: "Basic" },
  { id: "44444444-4444-4444-8444-444444444444", name: "C-PREMIUM-01", event: "Corporate", category: "Premium" },
  { id: "55555555-5555-4555-8555-555555555555", name: "B-BASIC-01", event: "Ulang Tahun", category: "Basic" },
];

export function CreateOrderForm({ onSuccess }: CreateOrderFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Local state for dynamic selection
  const [eventType, setEventType] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateOrderInput>({
    resolver: zodResolver(CreateOrderSchema),
    defaultValues: {
      clientName: "",
      clientWhatsapp: "",
      orderType: "digital_only",
      totalPrice: 0,
      templateId: undefined, // Must be UUID, so we will use a real-looking UUID format later or omit
    },
  });

  const selectedTemplateId = watch("templateId");

  // Derive available templates based on selected event and category
  const availableTemplates = useMemo(() => {
    if (!eventType || !category) return [];
    return DUMMY_TEMPLATES.filter(
      (t) => t.event === eventType && t.category === category
    );
  }, [eventType, category]);

  const onSubmit = async (values: CreateOrderInput) => {
    setLoading(true);
    setError(null);

    try {
      // In a real application, templateId must be a valid UUID.
      // If we are using dummy templates that aren't UUIDs, the backend zod schema might fail.
      // To bypass the UUID check for the mock phase, we'll ensure the mock IDs are real UUIDs,
      // or we can remove the templateId if it's optional, but the user explicitly chose one.
      // For now, let's just pass it as is (assume the backend uses uuid).
      // If the backend enforces valid UUIDs, we should convert our mock ids to valid UUID strings.
      
      const payload = {
        ...values,
        // Override mock templateId to undefined to prevent Postgres FK constraint violations
        templateId: undefined,
      };

      const result = await createOrderAction(payload);
      if (result.success) {
        onSuccess();
        router.refresh();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("Gagal membuat pesanan.");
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
              placeholder="Contoh: Aldi & Risa"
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

        <Divider my="xs" label="Pemilihan Template" labelPosition="center" />

        <Group grow align="flex-start">
          <Select
            label="Event Type"
            placeholder="Pilih Event"
            data={["Pernikahan", "Corporate", "Ulang Tahun"]}
            value={eventType}
            onChange={(val) => {
              setEventType(val);
              setValue("templateId", undefined); // Reset template when event changes
            }}
            radius="md"
          />
          <Select
            label="Kategori"
            placeholder="Pilih Kategori"
            data={["Basic", "Premium"]}
            value={category}
            onChange={(val) => {
              setCategory(val);
              setValue("templateId", undefined); // Reset template when category changes
            }}
            radius="md"
          />
        </Group>

        {eventType && category && (
          <div>
            <Text size="sm" fw={500} mb="xs">
              Template Tersedia
            </Text>
            {availableTemplates.length > 0 ? (
              <SimpleGrid cols={2} spacing="sm">
                {availableTemplates.map((template) => {
                  const isSelected = selectedTemplateId === template.id;
                  return (
                    <Card
                      key={template.id}
                      withBorder
                      shadow="sm"
                      radius="md"
                      p="sm"
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "border-brand bg-brand/10 dark:bg-brand/20"
                          : "hover:border-brand"
                      }`}
                      onClick={() => setValue("templateId", template.id)}
                    >
                      <Text size="sm" fw={isSelected ? 600 : 500} c={isSelected ? "brand" : "primary"}>
                        {template.name}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {template.category} • {template.event}
                      </Text>
                    </Card>
                  );
                })}
              </SimpleGrid>
            ) : (
              <Alert color="gray" variant="light" radius="md">
                Tidak ada template untuk kombinasi ini.
              </Alert>
            )}
            {errors.templateId && (
              <Text c="red" size="xs" mt={4}>
                {errors.templateId.message}
              </Text>
            )}
          </div>
        )}

        <Button
          type="submit"
          loading={loading}
          fullWidth
          color="sage"
          className="mt-6 bg-[#7A8F81] hover:bg-[#627668] text-white font-semibold transition-colors"
          leftSection={<PlusCircle size={18} />}
          radius="md"
        >
          Buat Pesanan
        </Button>
      </Stack>
    </form>
  );
}

