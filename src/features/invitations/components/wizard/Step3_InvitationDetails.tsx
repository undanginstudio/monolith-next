"use client";

import React from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import {
  TextInput,
  Stack,
  Text,
  Grid,
  Card,
  Accordion,
  Button,
  Group,
} from "@mantine/core";
import { User, Gift, Plus, Trash2 } from "lucide-react";
import type { z } from "zod";
import type { SaveWizardSchema } from "../../validation";

export function Step3_InvitationDetails() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<z.input<typeof SaveWizardSchema>>();

  const detailsErrors = errors.details as any;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "details.paymentMethods",
  });

  return (
    <Stack gap="lg">
      <div>
        <Text fw={700} size="lg" className="text-[#1E2522] dark:text-slate-100 mb-1">
          Detail Subjek & Acara
        </Text>
        <Text size="sm" className="text-secondary">
          Masukkan informasi terkait mempelai atau subjek acara. Field ini bersifat opsional bergantung pada tipe acara Anda.
        </Text>
      </div>

      <Accordion defaultValue="groom" variant="separated" keepMounted={true}>
        <Accordion.Item value="groom" className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E2522] rounded-xl overflow-hidden">
          <Accordion.Control icon={<User size={18} className="text-[#7A8F81]" />}>
            <Text fw={600}>Data Mempelai Pria (Opsional)</Text>
          </Accordion.Control>
          <Accordion.Panel>
            <Grid>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Lengkap"
                  placeholder="Nama lengkap pria"
                  radius="md"
                  {...register("details.groomName")}
                  error={detailsErrors?.groomName?.message}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Panggilan"
                  placeholder="Nama panggilan pria"
                  radius="md"
                  {...register("details.groomNickname")}
                  error={detailsErrors?.groomNickname?.message}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Ayah"
                  placeholder="Nama ayah pria"
                  radius="md"
                  {...register("details.groomFather")}
                  error={detailsErrors?.groomFather?.message}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Ibu"
                  placeholder="Nama ibu pria"
                  radius="md"
                  {...register("details.groomMother")}
                  error={detailsErrors?.groomMother?.message}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12 }}>
                <TextInput
                  label="Instagram"
                  placeholder="Tanpa @ (cth: joko_susanto)"
                  radius="md"
                  {...register("details.groomInstagram")}
                  error={detailsErrors?.groomInstagram?.message}
                />
              </Grid.Col>
            </Grid>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item value="bride" className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E2522] rounded-xl overflow-hidden">
          <Accordion.Control icon={<User size={18} className="text-[#7A8F81]" />}>
            <Text fw={600}>Data Mempelai Wanita (Opsional)</Text>
          </Accordion.Control>
          <Accordion.Panel>
            <Grid>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Lengkap"
                  placeholder="Nama lengkap wanita"
                  radius="md"
                  {...register("details.brideName")}
                  error={detailsErrors?.brideName?.message}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Panggilan"
                  placeholder="Nama panggilan wanita"
                  radius="md"
                  {...register("details.brideNickname")}
                  error={detailsErrors?.brideNickname?.message}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Ayah"
                  placeholder="Nama ayah wanita"
                  radius="md"
                  {...register("details.brideFather")}
                  error={detailsErrors?.brideFather?.message}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Ibu"
                  placeholder="Nama ibu wanita"
                  radius="md"
                  {...register("details.brideMother")}
                  error={detailsErrors?.brideMother?.message}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12 }}>
                <TextInput
                  label="Instagram"
                  placeholder="Tanpa @ (cth: siti_aminah)"
                  radius="md"
                  {...register("details.brideInstagram")}
                  error={detailsErrors?.brideInstagram?.message}
                />
              </Grid.Col>
            </Grid>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item value="other" className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E2522] rounded-xl overflow-hidden">
          <Accordion.Control icon={<User size={18} className="text-secondary" />}>
            <Text fw={600}>Data Acara Non-Pernikahan (Opsional)</Text>
          </Accordion.Control>
          <Accordion.Panel>
            <Grid>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Shahibul Bait (Tuan Rumah)"
                  placeholder="Untuk Aqiqah / Khitanan"
                  radius="md"
                  {...register("details.hostName")}
                  error={detailsErrors?.hostName?.message}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Anak"
                  placeholder="Untuk Aqiqah / Khitanan"
                  radius="md"
                  {...register("details.childName")}
                  error={detailsErrors?.childName?.message}
                />
              </Grid.Col>
            </Grid>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item value="gift" className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E2522] rounded-xl overflow-hidden">
          <Accordion.Control icon={<Gift size={18} className="text-amber-600" />}>
            <Text fw={600}>Hadiah Digital / Rekening (Opsional)</Text>
          </Accordion.Control>
          <Accordion.Panel>
            <Stack gap="md">
              {fields.map((field, index) => {
                const methodError = detailsErrors?.paymentMethods?.[index];
                return (
                  <Card key={field.id} withBorder radius="md" p="md" className="border-slate-100 dark:border-slate-800 bg-slate-50/20 dark:bg-neutral-900/10">
                    <Group justify="space-between" mb="xs">
                      <Text size="sm" fw={700} className="text-[#1E2522] dark:text-slate-300">Metode Pembayaran #{index + 1}</Text>
                      <Button
                        variant="subtle"
                        color="red"
                        size="xs"
                        leftSection={<Trash2 size={14} />}
                        onClick={() => remove(index)}
                        className="cursor-pointer"
                      >
                        Hapus
                      </Button>
                    </Group>
                    <Grid>
                      <Grid.Col span={{ base: 12, md: 4 }}>
                        <TextInput
                          label="Nama Bank / E-Wallet"
                          placeholder="cth: BCA / Gopay"
                          radius="md"
                          {...register(`details.paymentMethods.${index}.bankName` as const)}
                          error={methodError?.bankName?.message}
                        />
                      </Grid.Col>
                      <Grid.Col span={{ base: 12, md: 4 }}>
                        <TextInput
                          label="Nomor Rekening"
                          placeholder="1234567890"
                          radius="md"
                          {...register(`details.paymentMethods.${index}.bankAccountNumber` as const)}
                          error={methodError?.bankAccountNumber?.message}
                        />
                      </Grid.Col>
                      <Grid.Col span={{ base: 12, md: 4 }}>
                        <TextInput
                          label="Atas Nama"
                          placeholder="Pemilik Rekening"
                          radius="md"
                          {...register(`details.paymentMethods.${index}.bankAccountHolder` as const)}
                          error={methodError?.bankAccountHolder?.message}
                        />
                      </Grid.Col>
                    </Grid>
                  </Card>
                );
              })}

              <Button
                variant="outline"
                color="sage"
                onClick={() => append({ bankName: "", bankAccountNumber: "", bankAccountHolder: "" })}
                leftSection={<Plus size={16} />}
                className="border-[#7A8F81] text-[#7A8F81] hover:bg-[#7A8F81]/10 self-start cursor-pointer mt-2"
              >
                Tambah Metode Pembayaran
              </Button>
            </Stack>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Stack>
  );
}
