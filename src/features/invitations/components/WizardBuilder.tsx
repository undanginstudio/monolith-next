"use client";

import React, { useState } from "react";
import {
  Stepper,
  Button,
  Group,
  LoadingOverlay,
  Text,
  Alert,
  Paper,
  Card,
  Skeleton,
} from "@mantine/core";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { SaveWizardSchema, type SaveWizardInput } from "../validation";
import { saveWizardDataAction } from "../actions/wizard.actions";
import { Step1_CoreMetadata } from "./wizard/Step1_CoreMetadata";
import { Step2_Events } from "./wizard/Step2_Events";
import { Step3_InvitationDetails } from "./wizard/Step3_InvitationDetails";
import { Step4_Gallery } from "./wizard/Step4_Gallery";
import { Step5_Review } from "./wizard/Step5_Review";
import {
  FileText,
  Users,
  CalendarDays,
  Images,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Save,
  AlertCircle,
  Check,
  Lightbulb,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { notifications } from "@mantine/notifications";
import type { InvitationTree } from "../services/invitation.service";

// ---------------------------------------------------------------------------
// Step vector illustrations matching "Organic Clean & Fresh" style
// ---------------------------------------------------------------------------
function StepIllustration({ step }: { step: number }) {
  if (step === 0) {
    return (
      <svg
        width="180"
        height="180"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mx-auto"
      >
        {/* Background Leaves */}
        <path
          d="M40 100C30 80 15 75 15 75C15 75 35 65 45 85C50 95 40 100 40 100Z"
          fill="#A4B5A9"
          opacity="0.6"
        />
        <path
          d="M55 70C45 50 30 45 30 45C30 45 48 38 60 60C65 70 55 70 55 70Z"
          fill="#7A8F81"
          opacity="0.7"
        />
        <path
          d="M145 60C155 40 170 35 170 35C170 35 152 28 140 50C135 60 145 60 145 60Z"
          fill="#7A8F81"
          opacity="0.5"
        />
        <path
          d="M160 90C170 75 180 75 180 75C180 75 165 65 153 80C147 88 160 90 160 90Z"
          fill="#C2CDC5"
          opacity="0.8"
        />

        {/* Envelope back */}
        <path
          d="M30 110H170V160C170 165.523 165.523 170 160 170H40C34.4772 170 30 165.523 30 160V110Z"
          fill="#6B7D71"
        />

        {/* Phone */}
        <g>
          <rect
            x="70"
            y="50"
            width="60"
            height="95"
            rx="8"
            fill="#FFFFFF"
            stroke="#E2E8F0"
            strokeWidth="2"
          />
          <rect x="95" y="55" width="10" height="2" rx="1" fill="#CBD5E1" />

          {/* Screen Content */}
          <circle cx="100" cy="95" r="20" fill="#E9F0EC" />
          <circle
            cx="100"
            cy="95"
            r="26"
            stroke="#E9F0EC"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Play note */}
          <path
            d="M97 99V91C97 90.4477 97.4477 90 98 90H104C104.552 90 105 90.4477 105 91V94"
            stroke="#7A8F81"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="94" cy="99" r="3" fill="#7A8F81" />
          <circle cx="102" cy="97" r="3" fill="#7A8F81" />
        </g>

        {/* Envelope front */}
        <path
          d="M30 120L100 150L170 120V160C170 165.523 165.523 170 160 170H40C34.4772 170 30 165.523 30 160V120Z"
          fill="#7A8F81"
        />
        <path
          d="M30 110L100 142V170H40C34.4772 170 30 165.523 30 160V110Z"
          fill="#889C8F"
          opacity="0.9"
        />
        <path
          d="M170 110L100 142V170H160C165.523 170 170 165.523 170 160V110Z"
          fill="#889C8F"
          opacity="0.9"
        />
        <path d="M30 120L100 144L170 120" stroke="#9BB0A2" strokeWidth="1.5" />
      </svg>
    );
  }

  if (step === 1) {
    return (
      <svg
        width="180"
        height="180"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mx-auto"
      >
        {/* Calendar and Clock */}
        <rect
          x="40"
          y="60"
          width="80"
          height="80"
          rx="8"
          fill="#FFFFFF"
          stroke="#7A8F81"
          strokeWidth="3"
        />
        <rect x="40" y="60" width="80" height="20" fill="#7A8F81" />
        <circle cx="60" cy="95" r="4" fill="#E2E8F0" />
        <circle cx="80" cy="95" r="4" fill="#E2E8F0" />
        <circle cx="100" cy="95" r="4" fill="#E2E8F0" />
        <circle cx="60" cy="115" r="4" fill="#E9F0EC" />
        <circle cx="80" cy="115" r="4" fill="#7A8F81" />
        <circle cx="100" cy="115" r="4" fill="#E9F0EC" />

        {/* Clock overlap */}
        <circle
          cx="130"
          cy="120"
          r="30"
          fill="#FFFFFF"
          stroke="#E2E8F0"
          strokeWidth="3"
        />
        <path
          d="M130 100V120H145"
          stroke="#7A8F81"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Pin */}
        <path
          d="M150 50C150 35 130 35 130 50C130 65 150 80 150 80C150 80 170 65 170 50C170 35 150 35 150 50Z"
          fill="#E9F0EC"
          stroke="#7A8F81"
          strokeWidth="2"
        />
        <circle cx="150" cy="50" r="4" fill="#7A8F81" />
      </svg>
    );
  }

  if (step === 2) {
    return (
      <svg
        width="180"
        height="180"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mx-auto"
      >
        {/* Bride and Groom avatars */}
        <circle
          cx="70"
          cy="100"
          r="35"
          fill="#E9F0EC"
          stroke="#7A8F81"
          strokeWidth="2"
        />
        <path
          d="M50 125C50 115 59 107 70 107C81 107 90 115 90 125"
          stroke="#7A8F81"
          strokeWidth="2"
        />

        <circle
          cx="130"
          cy="100"
          r="35"
          fill="#FFFFFF"
          stroke="#E2E8F0"
          strokeWidth="2"
        />
        <path
          d="M110 125C110 115 119 107 130 107C141 107 150 115 150 125"
          stroke="#7A8F81"
          strokeWidth="2"
        />

        {/* Floating Heart */}
        <path
          d="M100 65C100 65 95 55 85 55C75 55 70 65 75 75C80 85 100 95 100 95C100 95 120 85 125 75C130 65 125 55 115 55C105 55 100 65 100 65Z"
          fill="#7A8F81"
          opacity="0.8"
        />
      </svg>
    );
  }

  if (step === 3) {
    return (
      <svg
        width="180"
        height="180"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mx-auto"
      >
        {/* Gallery polaroids */}
        <g transform="rotate(-10 60 100)">
          <rect
            x="40"
            y="50"
            width="60"
            height="75"
            rx="4"
            fill="#FFFFFF"
            stroke="#E2E8F0"
            strokeWidth="2"
          />
          <rect x="45" y="55" width="50" height="50" fill="#E9F0EC" />
          <circle cx="70" cy="115" r="3" fill="#CBD5E1" />
        </g>
        <g transform="rotate(15 130 100)">
          <rect
            x="100"
            y="50"
            width="60"
            height="75"
            rx="4"
            fill="#FFFFFF"
            stroke="#7A8F81"
            strokeWidth="2"
          />
          <rect
            x="105"
            y="55"
            width="50"
            height="50"
            fill="#7A8F81"
            opacity="0.1"
          />
          <circle cx="130" cy="115" r="3" fill="#7A8F81" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      width="180"
      height="180"
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto"
    >
      {/* Review / Confirm Checklist Seal */}
      <circle cx="100" cy="100" r="50" fill="#E9F0EC" />
      <circle
        cx="100"
        cy="100"
        r="40"
        stroke="#7A8F81"
        strokeWidth="3"
        strokeDasharray="5 5"
      />
      <path
        d="M85 100L95 110L115 90"
        stroke="#7A8F81"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
interface WizardBuilderProps {
  invitationId: string;
  /** Pre-populated data from DB (for edit mode); undefined = fresh blank form */
  initialData?: InvitationTree;
}

// ---------------------------------------------------------------------------
// Default values mapper
// ---------------------------------------------------------------------------
function buildDefaults(data?: InvitationTree): SaveWizardInput {
  const defaultEvent = {
    eventName: "",
    date: "",
    startTime: "",
    endTime: "",
    timezone: "WIB" as const,
    placeName: "",
    address: "",
    mapsUrl: "",
  };

  if (!data) {
    return {
      title: "",
      musicUrl: "",
      events: [defaultEvent],
      galleries: [],
      details: {
        groomName: "",
        groomNickname: "",
        groomFather: "",
        groomMother: "",
        groomInstagram: "",
        brideName: "",
        brideNickname: "",
        brideFather: "",
        brideMother: "",
        brideInstagram: "",
        hostName: "",
        childName: "",
        bankName: "",
        bankAccountNumber: "",
        bankAccountHolder: "",
        paymentMethods: [],
      },
    };
  }

  const loadedEvents = (data.events ?? []).map((e) => ({
    eventName: e.eventName,
    date: e.date ? String(e.date).split("T")[0] : "", // Ensure YYYY-MM-DD
    startTime: (e.startTime ?? "").substring(0, 5), // Strip Postgres seconds (09:00:00 -> 09:00)
    endTime: (e.endTime ?? "").substring(0, 5),
    timezone: e.timezone ?? "WIB",
    placeName: e.placeName,
    address: e.address ?? "",
    mapsUrl: e.mapsUrl ?? "",
  }));

  return {
    title: data.invitation?.title ?? "",
    musicUrl: data.invitation?.musicUrl ?? "",
    events: loadedEvents.length > 0 ? loadedEvents : [defaultEvent],
    galleries: (data.galleries ?? []).map((g) => ({
      mediaType: g.mediaType as any,
      mediaUrl: g.mediaUrl,
      sortOrder: g.sortOrder ?? 0,
    })),
    details: {
      groomName: data.details?.groomName ?? "",
      groomNickname: data.details?.groomNickname ?? "",
      groomFather: data.details?.groomFather ?? "",
      groomMother: data.details?.groomMother ?? "",
      groomInstagram: data.details?.groomInstagram ?? "",
      brideName: data.details?.brideName ?? "",
      brideNickname: data.details?.brideNickname ?? "",
      brideFather: data.details?.brideFather ?? "",
      brideMother: data.details?.brideMother ?? "",
      brideInstagram: data.details?.brideInstagram ?? "",
      hostName: data.details?.hostName ?? "",
      childName: data.details?.childName ?? "",
      bankName: data.details?.bankName ?? "",
      bankAccountNumber: data.details?.bankAccountNumber ?? "",
      bankAccountHolder: data.details?.bankAccountHolder ?? "",
      paymentMethods: (() => {
        if (data.details?.paymentMethodsJson) {
          try {
            return JSON.parse(data.details.paymentMethodsJson);
          } catch (e) {
            console.error(e);
          }
        }
        if (data.details?.bankName || data.details?.bankAccountNumber) {
          return [
            {
              bankName: data.details.bankName ?? "",
              bankAccountNumber: data.details.bankAccountNumber ?? "",
              bankAccountHolder: data.details.bankAccountHolder ?? "",
            },
          ];
        }
        return [];
      })(),
    },
  };
}

// ---------------------------------------------------------------------------
// Step definitions
// ---------------------------------------------------------------------------
// NOTE: Angka-angka teknis (ukuran file, jumlah maksimal, dsb.) di bawah ini
// masih ASUMSI UMUM. Sesuaikan dengan batas asli di SaveWizardSchema /
// endpoint upload Anda sebelum rilis ke production.
const STEPS = [
  {
    label: "Metadata",
    description: "Judul & Musik",
    icon: <FileText size={16} />,
    component: <Step1_CoreMetadata slug="" />,
    sidePanel: {
      title: "Judul undangan & musik latar",
      desc: "Dua elemen pembuka yang pertama kali dilihat dan didengar tamu.",
      specs: [
        { label: "Judul undangan", value: "Maks. 255 karakter" },
        { label: "Musik latar", value: "URL MP3 atau embed YouTube" },
        { label: "Autoplay", value: "Diputar otomatis saat undangan dibuka" },
      ],
      tip: "Pastikan link musik dapat diakses publik — tautan private atau unlisted bisa gagal diputar.",
    },
  },
  {
    label: "Acara",
    description: "Waktu & Lokasi",
    icon: <CalendarDays size={16} />,
    component: <Step2_Events />,
    sidePanel: {
      title: "Detail waktu & lokasi acara",
      desc: "Setiap sesi acara (mis. Akad, Resepsi) butuh data berikut agar lengkap.",
      specs: [
        { label: "Jumlah sesi", value: "Minimal 1, boleh lebih dari satu" },
        { label: "Waktu", value: "Tanggal, jam mulai–selesai, zona waktu" },
        { label: "Lokasi", value: "Nama tempat & alamat lengkap" },
      ],
      tip: "Sertakan link Google Maps agar tombol 'Petunjuk Arah' otomatis aktif di halaman undangan.",
    },
  },
  {
    label: "Detail",
    description: "Subjek Acara",
    icon: <Users size={16} />,
    component: <Step3_InvitationDetails />,
    sidePanel: {
      title: "Data mempelai & subjek acara",
      desc: "Informasi kedua mempelai yang akan tampil di halaman undangan.",
      specs: [
        {
          label: "Wajib diisi",
          value: "Nama lengkap, nama panggilan, nama orang tua",
        },
        { label: "Opsional", value: "Akun Instagram" },
        { label: "Hadiah digital", value: "Info rekening bank (opsional)" },
      ],
      tip: "Field yang tidak relevan boleh dikosongkan — bagian tersebut otomatis disembunyikan di halaman undangan.",
    },
  },
  {
    label: "Galeri",
    description: "Foto & Video",
    icon: <Images size={16} />,
    component: <Step4_Gallery />,
    sidePanel: {
      title: "Unggah foto & video kenangan",
      desc: "Lengkapi galeri dengan foto dan video terbaik sesuai batas berikut.",
      specs: [
        {
          label: "Format foto",
          value: "JPG, PNG, atau WebP · maks. 5 MB/file",
        },
        { label: "Format video", value: "MP4 · maks. 20 MB/file" },
        { label: "Jumlah media", value: "Maks. 10 file untuk galeri" },
      ],
      tip: "Gunakan foto dengan orientasi potret (rasio 4:5 atau 9:16) agar tampil rapi di layar HP.",
    },
  },
  {
    label: "Tinjauan",
    description: "Konfirmasi",
    icon: <CheckCircle size={16} />,
    component: <Step5_Review />,
    sidePanel: {
      title: "Tinjau sebelum menerbitkan",
      desc: "Pastikan semua bagian berikut sudah benar sebelum menerbitkan.",
      specs: [
        { label: "Metadata", value: "Judul & musik latar" },
        { label: "Acara", value: "Jadwal & lokasi tiap sesi" },
        { label: "Detail", value: "Data mempelai" },
        { label: "Galeri", value: "Jumlah foto/video yang diunggah" },
      ],
      tip: "Undangan yang telah terbit tetap dapat diedit kapan saja melalui Dasbor.",
    },
  },
];

// ---------------------------------------------------------------------------
// WizardBuilder Component
// ---------------------------------------------------------------------------

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 30 : -30,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir < 0 ? 30 : -30,
    opacity: 0,
  }),
};

export function WizardBuilder({
  invitationId,
  initialData,
}: WizardBuilderProps) {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const methods = useForm<z.input<typeof SaveWizardSchema>>({
    resolver: zodResolver(SaveWizardSchema),
    defaultValues: buildDefaults(initialData),
    mode: "onChange",
  });

  const {
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = methods;
  const watchedValues = watch();

  const isStepValid = (stepIndex: number) => {
    const fields = STEP_FIELD_KEYS[stepIndex];
    if (!fields || fields.length === 0) return true;

    if (stepIndex === 0) {
      return SaveWizardSchema.pick({ title: true, musicUrl: true }).safeParse({
        title: watchedValues.title,
        musicUrl: watchedValues.musicUrl,
      }).success;
    }
    if (stepIndex === 1) {
      return SaveWizardSchema.pick({ events: true }).safeParse({
        events: watchedValues.events,
      }).success;
    }
    if (stepIndex === 2) {
      return SaveWizardSchema.pick({ details: true }).safeParse({
        details: watchedValues.details,
      }).success;
    }
    if (stepIndex === 3) {
      return SaveWizardSchema.pick({ galleries: true }).safeParse({
        galleries: watchedValues.galleries,
      }).success;
    }
    return true;
  };

  // Validate only the fields relevant to the current step before advancing
  const STEP_FIELD_KEYS: Array<Array<keyof z.input<typeof SaveWizardSchema>>> =
    [
      ["title", "musicUrl"],
      ["events"],
      ["details"],
      ["galleries"],
      [], // Review step — no validation needed
    ];

  const handleNext = async () => {
    const fieldsToValidate = STEP_FIELD_KEYS[activeStep];
    const valid = await trigger(fieldsToValidate);
    if (valid) {
      setDirection(1);
      setActiveStep((s) => Math.min(s + 1, STEPS.length - 1));
      setErrorMsg(null);
    }
  };

  const handleBack = () => {
    setDirection(-1);
    setActiveStep((s) => Math.max(s - 1, 0));
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const onSubmit = async (data: z.input<typeof SaveWizardSchema>) => {
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const result = await saveWizardDataAction(
        invitationId,
        data as SaveWizardInput,
      );

      if (result.success) {
        notifications.show({
          title: "Berhasil Disimpan!",
          message: `Undangan berhasil disimpan! (${result.data.eventsCount} acara, ${result.data.galleriesCount} galeri)`,
          color: "teal",
          icon: <Check size={16} />,
        });
        router.push("/dashboard/invitations");
      } else {
        setErrorMsg(result.error ?? "Terjadi kesalahan saat menyimpan.");
      }
    } catch (err) {
      setErrorMsg("Koneksi gagal. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const isLastStep = activeStep === STEPS.length - 1;

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="relative">
        <LoadingOverlay
          visible={submitting}
          overlayProps={{ blur: 3, backgroundOpacity: 0.4 }}
          loaderProps={{ color: "#7A8F81", type: "dots" }}
        />

        {/* ── STEPPER HEADER ── */}
        <Paper
          radius="xl"
          className="sticky top-[86px] z-20 border border-slate-100 dark:border-neutral-800 bg-surface mb-6 overflow-hidden shadow-sm transition-shadow duration-300"
          withBorder
          p="lg"
        >
          <Stepper
            active={activeStep}
            onStepClick={undefined} // Disable direct step clicking to enforce order
            color="#7A8F81"
            size="sm"
            radius="xl"
            completedIcon={
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="flex items-center justify-center w-full h-full text-white"
              >
                <Check size={16} strokeWidth={3} />
              </motion.div>
            }
            classNames={{
              root: "px-2 md:px-8",
              step: "flex flex-col items-center gap-3",
              stepBody: "mt-0 m-0", // reset margins
              stepIcon:
                "transition-all duration-300 ease-in-out border-2 bg-white z-10 w-8 h-8",
              separator:
                "h-[2px] transition-all duration-300 ease-in-out -mt-[3.5rem] bg-slate-200 dark:bg-slate-700",
            }}
            styles={{
              step: {
                cursor: "default",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
              },
              stepBody: {
                marginLeft: 0,
                marginTop: "4px",
                textAlign: "center",
              },
              stepIcon: {
                borderWidth: 2,
              },
              separator: {
                marginTop: "-40px",
              },
            }}
          >
            {STEPS.map((step, i) => {
              const isActive = activeStep === i;
              const isValid = isStepValid(i);
              return (
                <Stepper.Step
                  key={i}
                  icon={isValid ? <Text size="sm">{i + 1}</Text> : i + 1}
                  color={isValid ? "teal" : "#7A8F81"}
                  label={
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex shrink-0 items-center justify-center w-10 h-10 rounded-xl transition-colors duration-300 ${
                          isActive
                            ? "bg-[#E9F0EC] text-[#7A8F81] dark:bg-[#7A8F81]/20"
                            : "bg-slate-50 text-slate-400 border border-slate-100 dark:bg-slate-800 dark:border-slate-700"
                        }`}
                      >
                        {step.icon}
                      </div>
                      <div className="hidden lg:block">
                        <Text
                          fw={700}
                          size="sm"
                          className={
                            isActive
                              ? "text-[#1E2522] dark:text-[#F4F7F5]"
                              : "text-secondary"
                          }
                        >
                          {step.label}
                        </Text>
                        <Text
                          size="xs"
                          className="text-slate-400 dark:text-slate-500"
                        >
                          {step.description}
                        </Text>
                      </div>
                    </div>
                  }
                />
              );
            })}
          </Stepper>
        </Paper>

        {/* ── ACTIVE STEP VIEWPORT ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* ── SIDE PANEL ── */}
          <div className="md:col-span-4 lg:col-span-4">
            <div className="md:sticky md:top-[225px] h-fit">
              <Card
                radius="xl"
                className="relative bg-[#F4F7F5] dark:bg-[#1E2522]/50 border border-slate-100 dark:border-slate-800 shadow-none p-6 flex flex-col gap-6"
              >
                {/* Soft decorative backdrop blob (kept inside card bounds so no overflow-hidden is needed) */}
                <div className="pointer-events-none absolute top-2 right-2 w-28 h-28 rounded-full bg-[#E9F0EC] dark:bg-[#7A8F81]/10 blur-2xl" />

                <div className="relative">
                  <div className="flex justify-center mb-5 pt-2">
                    <div className="flex items-center justify-center w-[148px] h-[148px] sm:w-[168px] sm:h-[168px] rounded-full bg-white dark:bg-[#1E2522] shadow-sm ring-1 ring-black/[0.03] dark:ring-white/5">
                      <div className="scale-[0.78] sm:scale-90">
                        <StepIllustration step={activeStep} />
                      </div>
                    </div>
                  </div>
                  <Text
                    fw={700}
                    size="lg"
                    className="mb-1.5 text-center text-[#1E2522] dark:text-[#F4F7F5]"
                  >
                    {STEPS[activeStep].sidePanel.title}
                  </Text>
                  <Text size="sm" className="text-secondary text-center">
                    {STEPS[activeStep].sidePanel.desc}
                  </Text>
                </div>

                {/* Spec checklist */}
                <div className="relative flex flex-col gap-2.5 rounded-2xl bg-white/70 dark:bg-black/10 border border-slate-100 dark:border-slate-800 p-4">
                  {STEPS[activeStep].sidePanel.specs.map((spec, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-3 ${
                        idx !== STEPS[activeStep].sidePanel.specs.length - 1
                          ? "pb-2.5 border-b border-slate-100 dark:border-slate-800"
                          : ""
                      }`}
                    >
                      <div className="mt-0.5 shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-[#E9F0EC] dark:bg-[#7A8F81]/20">
                        <Check
                          size={12}
                          className="text-[#7A8F81]"
                          strokeWidth={3}
                        />
                      </div>
                      <div className="min-w-0">
                        <Text
                          size="xs"
                          fw={600}
                          className="text-[#1E2522] dark:text-[#F4F7F5] leading-tight"
                        >
                          {spec.label}
                        </Text>
                        <Text
                          size="xs"
                          className="text-secondary leading-snug wrap-break-words"
                        >
                          {spec.value}
                        </Text>
                      </div>
                    </div>
                  ))}
                </div>

                <Card
                  radius="md"
                  className="relative bg-[#E9F0EC] dark:bg-slate-800/50 text-left border-none shadow-none"
                >
                  <Group gap="xs" mb={4} wrap="nowrap">
                    <Lightbulb size={16} className="text-[#7A8F81] shrink-0" />
                    <Text
                      fw={600}
                      size="sm"
                      className="text-[#1E2522] dark:text-slate-200"
                    >
                      Tip
                    </Text>
                  </Group>
                  <Text size="xs" className="text-secondary leading-relaxed">
                    {STEPS[activeStep].sidePanel.tip}
                  </Text>
                </Card>
              </Card>
            </div>
          </div>

          {/* ── FORM CONTENT ── */}
          <div className="md:col-span-8 lg:col-span-8 flex flex-col h-full">
            <Paper
              radius="xl"
              className="border border-slate-100 dark:border-neutral-800 bg-surface overflow-hidden flex flex-col flex-1"
              withBorder
              p="xl"
            >
              <div className="flex-1 min-h-[400px] relative">
                <Skeleton visible={submitting} radius="md">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={activeStep}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    {activeStep === 0 && (
                      <Step1_CoreMetadata
                        slug={initialData?.invitation?.slug ?? ""}
                      />
                    )}
                    {activeStep === 1 && <Step2_Events />}
                    {activeStep === 2 && <Step3_InvitationDetails />}
                    {activeStep === 3 && <Step4_Gallery />}
                    {activeStep === 4 && <Step5_Review />}
                  </motion.div>
                </AnimatePresence>
                </Skeleton>
              </div>

              {/* ── SUCCESS / ERROR ALERTS ── */}
              {successMsg && (
                <Alert
                  mt="lg"
                  icon={<CheckCircle size={18} />}
                  color="teal"
                  variant="light"
                  radius="md"
                  title="Berhasil Disimpan!"
                >
                  {successMsg}
                </Alert>
              )}
              {errorMsg && (
                <Alert
                  mt="lg"
                  icon={<AlertCircle size={18} />}
                  color="red"
                  variant="light"
                  radius="md"
                  title="Gagal Menyimpan"
                >
                  {errorMsg}
                </Alert>
              )}

              {/* ── NAVIGATION BUTTONS ── */}
              <Group
                justify="space-between"
                mt="xl"
                pt="md"
                className="border-t border-slate-100 dark:border-neutral-800 mt-auto"
              >
                <Button
                  type="button"
                  variant="outline"
                  leftSection={<ChevronLeft size={16} />}
                  onClick={handleBack}
                  disabled={activeStep === 0}
                  radius="md"
                  className="border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-500 transition-all duration-200 disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:shadow-none"
                >
                  Sebelumnya
                </Button>

                {!isLastStep ? (
                  <Button
                    key="next-btn"
                    type="button"
                    color="sage"
                    rightSection={<ArrowRight size={16} />}
                    onClick={handleNext}
                    className="bg-[#7A8F81] hover:bg-[#627668] text-white font-semibold flex items-center gap-1"
                    radius="md"
                  >
                    Selanjutnya
                  </Button>
                ) : (
                  <Button
                    key="submit-btn"
                    type="submit"
                    color="sage"
                    leftSection={<Save size={16} />}
                    loading={submitting}
                    className="bg-[#7A8F81] hover:bg-[#627668] text-white font-semibold px-6"
                    radius="md"
                  >
                    Simpan Undangan
                  </Button>
                )}
              </Group>
            </Paper>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
