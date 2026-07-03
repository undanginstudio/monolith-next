"use client";

import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { VerifyPaymentSchema, type VerifyPaymentInput } from "../validation";
import { verifyPaymentAction } from "../actions/order.actions";
import { TextInput, NumberInput, FileInput, Button, Stack, Select, Alert } from "@mantine/core";
import { AlertCircle, Upload, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

interface VerifyPaymentFormProps {
  orderId: string;
  onSuccess: () => void;
}

export function VerifyPaymentForm({ orderId, onSuccess }: VerifyPaymentFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyPaymentInput>({
    resolver: zodResolver(VerifyPaymentSchema),
    defaultValues: {
      orderId,
      bankDestination: "",
      senderName: "",
      amountPaid: 0,
      receiptImageUrl: "https://placehold.co/600x400.png", // Initial placeholder to pass Zod on client
    },
  });

  const onSubmit = async (values: VerifyPaymentInput) => {
    setLoading(true);
    setError(null);

    // DUMMY IMPLEMENTATION FOR UPLOAD:
    // We already set a placeholder URL. In production, we'd upload the File 
    // from <FileInput> to S3 and put the resulting URL in values.receiptImageUrl.
    const payload = {
      ...values,
      receiptImageUrl: "https://placehold.co/600x400.png?text=Bukti+Transfer",
    };

    try {
      const result = await verifyPaymentAction(payload);
      if (result.success) {
        onSuccess();
        router.refresh();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("Terjadi kesalahan saat memverifikasi pembayaran.");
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
          name="bankDestination"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              label="Bank Tujuan"
              placeholder="Pilih Bank"
              data={["BCA", "Mandiri", "BNI", "BRI", "BSI"]}
              error={errors.bankDestination?.message}
              radius="md"
            />
          )}
        />

        <Controller
          name="senderName"
          control={control}
          render={({ field }) => (
            <TextInput
              {...field}
              label="Nama Pengirim"
              placeholder="Contoh: Budi Santoso"
              error={errors.senderName?.message}
              radius="md"
            />
          )}
        />

        <Controller
          name="amountPaid"
          control={control}
          render={({ field }) => (
            <NumberInput
              {...field}
              label="Nominal Transfer"
              placeholder="0"
              prefix="Rp "
              thousandSeparator="."
              decimalSeparator=","
              error={errors.amountPaid?.message}
              radius="md"
            />
          )}
        />

        {/* Dummy File Input for UX */}
        <FileInput
          label="Bukti Transfer (Struk)"
          placeholder="Pilih file gambar..."
          leftSection={<Upload size={16} className="text-secondary" />}
          accept="image/png,image/jpeg,image/jpg"
          radius="md"
          description="Hanya menerima format JPG, PNG."
        />

        <Button
          type="submit"
          loading={loading}
          fullWidth
          color="teal"
          className="mt-4 bg-[#00D287] hover:bg-[#00D287]/90 text-white font-semibold transition-colors"
          leftSection={<CheckCircle size={18} />}
          radius="md"
        >
          Verify & Approve Payment
        </Button>
      </Stack>
    </form>
  );
}
