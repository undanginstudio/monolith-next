"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import {
  Text,
  Button,
  TextInput,
  Textarea,
  ActionIcon,
  CopyButton,
  Tooltip,
} from "@mantine/core";
import {
  MapPin,
  CalendarDays,
  Clock,
  Heart,
  Send,
  Volume2,
  VolumeX,
  BookOpen,
  Copy,
  Check,
  Tv,
} from "lucide-react";
import type {
  Invitation,
  InvitationDetail,
  InvitationEvent,
} from "@/server/schema/invitations";

export interface TemplateProps {
  invitation: Invitation;
  invitation_details: InvitationDetail | null;
  invitation_events: InvitationEvent[];
}

export function WBasic02({
  invitation,
  invitation_details,
  invitation_events,
}: TemplateProps) {
  // Navigation, Music, and Guest Param Controls
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [guestName, setGuestName] = useState("Tamu Kehormatan");

  // RSVP Form States
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpWish, setRsvpWish] = useState("");
  const [wishes, setWishes] = useState<
    Array<{ name: string; wish: string; date: string }>
  >([
    {
      name: "Keluarga Besar Budi",
      wish: "Selamat menempuh hidup baru Habib dan Adiba! Semoga sakinah mawaddah warahmah.",
      date: "5 Juli 2026",
    },
    {
      name: "Siti Rahma",
      wish: "Selamat yaa Adiba! Cantik sekali hari ini. Bahagia selalu bersama suami.",
      date: "5 Juli 2026",
    },
    {
      name: "Rian & Risa",
      wish: "Happy Wedding bro Habib! Semoga lancar akad dan resepsinya hari ini. Mantuul!",
      date: "5 Juli 2026",
    },
  ]);

  // Read guest query parameter (e.g. ?to=Budi+Santoso)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const to = params.get("to") || params.get("g");
      if (to) {
        setGuestName(decodeURIComponent(to));
      }
    }
  }, []);

  // Initialize Lenis smooth scroll once the invitation is opened
  useEffect(() => {
    if (!isOpen) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, [isOpen]);

  const handleOpenInvitation = () => {
    setIsOpen(true);
    setIsPlaying(true);
    if (audioRef.current) {
      audioRef.current
        .play()
        .catch((err) => console.log("Audio play error:", err));
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current
        .play()
        .catch((err) => console.log("Audio play error:", err));
    }
    setIsPlaying(!isPlaying);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName) return;

    // Add to wishes array locally
    setWishes((prev) => [
      {
        name: rsvpName,
        wish: rsvpWish || "Selamat menempuh hidup baru!",
        date: "Hari ini",
      },
      ...prev,
    ]);

    setRsvpName("");
    setRsvpWish("");
  };

  const formatDate = (d: string | null | Date) => {
    if (!d) return "Senin, 28 Desember 2026";
    try {
      const dateObj = typeof d === "string" ? new Date(d + "T00:00:00") : d;
      return dateObj.toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return String(d);
    }
  };

  // Stagger reveal config
  const fadeUpVariant = {
    hidden: { opacity: 0, y: 40, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 1.2,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
      },
    },
  };

  return (
    <div
      className={`min-h-screen bg-[#E5E2DB] text-[#3E3E3E] flex justify-center items-center py-0 md:py-8 font-sans selection:bg-[#E8D3C3]/50 ${isOpen ? "overflow-y-auto" : "h-screen overflow-hidden"}`}
    >
      {/* Google Fonts loaded exactly from original site */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Great+Vibes&family=Montserrat:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Hidden Audio element for backsound track */}
      <audio
        ref={audioRef}
        src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/Tiara-Andini-Arsy-Widianto-Lagu-Pernikahan-Kita-1.53-2.mp3"
        loop
        preload="auto"
      />

      {/* ── MOBILE-FIRST PREVIEW CELL (IDENTICAL TO ELEMENTOR LAYOUT VIEWPORT) ── */}
      <div
        className={`w-full max-w-md bg-[#FCF9F2] shadow-[0_20px_60px_rgba(0,0,0,0.15)] relative flex flex-col justify-between border border-white/40 ${isOpen ? "min-h-[100dvh]" : "h-[100dvh] overflow-hidden"}`}
      >
        {/* Dynamic Background Textures from Spesial-06 */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40 z-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://inv.punakawandigital.id/wp-content/uploads/2026/06/bg-tema-06-scaled-1-1.webp')",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.07] z-0 bg-repeat"
          style={{
            backgroundImage:
              "url('https://inv.punakawandigital.id/wp-content/uploads/2026/06/bintik2-1-1.png')",
          }}
        />

        {/* ── ENVELOPE / LAYAR PEMBUKA (Identical layout) ── */}
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{
                y: "-100dvh",
                opacity: 0,
                transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
              }}
              className="absolute inset-0 bg-[#1c2536] z-50 flex flex-col justify-between text-center overflow-hidden select-none"
            >
              {/* Top part couple picture fading to navy */}
              <div
                className="absolute top-0 left-0 w-full h-[58%] bg-cover bg-center z-0"
                style={{
                  backgroundImage:
                    "url('https://inv.punakawandigital.id/wp-content/uploads/2026/06/24NN074-5-e1725507303726-1.jpg')",
                }}
              >
                {/* Smooth fade-to-navy gradient */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#1c2536]/30 to-[#1c2536] z-10" />
              </div>

              {/* Top-Left Corner Flower with Natural sway animation */}
              <motion.div
                className="absolute top-0 left-0 w-40 h-40 pointer-events-none z-20 origin-top-left"
                animate={{
                  rotate: [0, 2.5, 0],
                  y: [0, 4, 0],
                  x: [0, -3, 0],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-2-1-1.webp"
                  alt="Top Left Flower"
                  className="w-full h-full object-contain scale-x-[-1]"
                />
              </motion.div>

              {/* Top-Right Corner Flower with Natural sway animation */}
              <motion.div
                className="absolute top-0 right-0 w-40 h-40 pointer-events-none z-20 origin-top-right"
                animate={{
                  rotate: [0, -3, 0],
                  y: [0, 5, 0],
                  x: [0, 2, 0],
                }}
                transition={{
                  duration: 7,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-3-1-1.webp"
                  alt="Top Right Flower"
                  className="w-full h-full object-contain"
                />
              </motion.div>

              {/* Bottom-Left Overlapping Flowers (Identical to reference screenshot) */}
              <div className="absolute bottom-0 left-0 w-full h-56 pointer-events-none z-20">
                {/* 4. TEMA-06-BUNGA-1-e1724143311197-1-1.webp */}
                <motion.img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-1-e1724143311197-1-1.webp"
                  alt="Flower Layer 4"
                  className="absolute bottom-[-50px] left-[-25px] w-[20%] object-contain origin-bottom-left"
                  animate={{ rotate: [0, -2, 0] }}
                  transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />

                {/* 5. TEMA-06-BUNGA-2-1-1.webp */}
                <motion.img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-2-1-1.webp"
                  alt="Flower Layer 5"
                  className="absolute bottom-[-35px] left-[-30px] w-[48%] object-contain origin-bottom-left"
                  animate={{ rotate: [0, 2, 0], y: [0, -2, 0] }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />

                {/* 1. TEMA-06-BUNGA-6-1-1.webp */}
                <motion.img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-6-1-1.webp"
                  alt="Flower Layer 1"
                  className="absolute bottom-[-55px] left-[-45px] w-[50%] object-contain origin-bottom-left"
                  animate={{ rotate: [0, 1.5, 0], y: [0, -3, 0] }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />

                {/* 6. TEMA-06-BUNGA-5-1-1.webp */}
                <motion.img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-5-1-1.webp"
                  alt="Flower Layer 2"
                  className="absolute bottom-[-65px] left-[-20px] w-[45%] object-contain origin-bottom-left"
                  animate={{ rotate: [0, -1.5, 0], x: [0, 2, 0] }}
                  transition={{
                    duration: 7,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />

                {/* 7. TEMA-06-BUNGA-5-1-1.webp (Versi Berdiri) */}
                {/* <motion.img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-5-1-1.webp"
                  alt="Flower Vertical"
                  className="absolute bottom-[-10px] left-[-10px] w-[40%] object-contain origin-bottom-left"
                  
                  transition={{
                    duration: 7,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  initial={{ rotate: -135 }}
                  animate={{
                    rotate: [-135, -137, -135],
                    x: [0, 2, 0],
                  }}
                  style={{
                    transformOrigin: "bottom left",
                  }}
                /> */}

                {/* 2. TEMA-06-BUNGA-5-1-1.webp */}
                <motion.img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-5-1-1.webp"
                  alt="Flower Layer 2"
                  className="absolute bottom-[-65px] left-[-20px] w-[45%] object-contain origin-bottom-left"
                  animate={{ rotate: [0, -1.5, 0], x: [0, 2, 0] }}
                  transition={{
                    duration: 7,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />

                {/* 3. TEMA-06-BUNGA-3-1-1.webp */}
                <motion.img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-3-1-1.webp"
                  alt="Flower Layer 3"
                  className="absolute bottom-[-85px] left-[-5px] w-[50%] object-contain origin-bottom-left"
                  animate={{ rotate: [0, 1, 0], y: [0, -4, 0] }}
                  transition={{
                    duration: 9,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>

              {/* Bottom-Right Gold Glitter Dust Overlay */}
              <div
                className="absolute bottom-0 right-0 w-36 h-36 pointer-events-none z-10 bg-contain bg-bottom bg-no-repeat opacity-40"
                style={{
                  backgroundImage:
                    "url('https://inv.punakawandigital.id/wp-content/uploads/2026/06/bintik2-1-1.png')",
                }}
              />

              {/* Paper overlay */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.03] z-0 bg-repeat"
                style={{
                  backgroundImage:
                    "url('https://inv.punakawandigital.id/wp-content/uploads/2026/06/bintik2-1-1.png')",
                }}
              />

              {/* Spacer at the top */}
              <div className="h-[45%] z-10 pointer-events-none"></div>

              {/* Main Content Box (Sitting on Navy Bottom) */}
              <div className="z-20 flex flex-col items-center gap-5 px-6 pb-12 flex-grow justify-end">
                <span className="text-[10px] uppercase tracking-[0.4em] font-semibold text-white/70">
                  The Wedding of
                </span>

                <h1
                  className="text-4xl font-normal text-white tracking-wide my-1 select-none font-serif leading-none"
                  style={{
                    fontFamily: "'Great Vibes', cursive",
                    fontSize: "3.2rem",
                  }}
                >
                  {invitation.title || "Habib & Adiba"}
                </h1>

                <div className="w-12 h-[1px] bg-white/20 my-1"></div>

                <div className="flex flex-col gap-1.5 w-full max-w-[280px] mt-2">
                  <Text
                    size="xs"
                    className="uppercase tracking-[0.2em] text-white/50 font-medium"
                  >
                    Kepada Bapak/Ibu/Saudara/i
                  </Text>
                  <Text
                    size="lg"
                    fw={700}
                    className="font-sans text-white tracking-wide mt-1"
                  >
                    {guestName}
                  </Text>
                </div>

                <Button
                  onClick={handleOpenInvitation}
                  size="md"
                  radius="xl"
                  variant="filled"
                  className="mt-5 shadow-lg bg-white/25 hover:bg-white/35 active:scale-95 transition-all text-white font-medium border border-white/20"
                  leftSection={<BookOpen size={14} className="text-white" />}
                >
                  <span className="font-semibold text-xs tracking-wider">
                    Buka Undangan
                  </span>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── MAIN INVITATION CONTENT ── */}
        {isOpen && (
          <div className="w-full relative flex-grow z-10">
            {/* FLOATING MUSIC TOGGLE BUTTON */}
            <div className="fixed bottom-6 right-6 md:absolute md:bottom-6 md:right-6 z-40">
              <ActionIcon
                onClick={toggleMusic}
                color="#b89c7a"
                size="lg"
                radius="xl"
                variant="filled"
                className="shadow-lg hover:scale-110 active:scale-95 transition-all bg-[#b89c7a]"
              >
                {isPlaying ? (
                  <Volume2 size={18} className="text-white" />
                ) : (
                  <VolumeX size={18} className="text-white" />
                )}
              </ActionIcon>
            </div>

            {/* 1. HERO COVER SECTION */}
            <section className="relative min-h-[95dvh] flex flex-col justify-between p-8 text-center">
              {/* Corner Floral Ornaments */}
              <div className="absolute top-0 right-0 w-44 h-44 opacity-80 pointer-events-none">
                <img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-3-1-1.webp"
                  alt="Top Right Flower"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="absolute bottom-16 left-0 w-40 h-40 opacity-80 pointer-events-none">
                <img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-5-1-1.webp"
                  alt="Bottom Left Flower"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="my-auto flex flex-col items-center gap-4 pt-12 z-10">
                <motion.span
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUpVariant}
                  className="text-xs uppercase tracking-[0.35em] text-[#b89c7a] font-medium"
                >
                  The Wedding Of
                </motion.span>

                <motion.h1
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUpVariant}
                  className="text-4xl font-serif font-bold text-[#3E3E3E] tracking-wider leading-tight italic my-4"
                >
                  {invitation.title || "Habib & Adiba"}
                </motion.h1>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUpVariant}
                  className="w-10 h-[1.5px] bg-[#e8d3c3]"
                />

                <motion.p
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUpVariant}
                  className="font-serif text-[#3E3E3E] mt-4 tracking-wide text-sm"
                >
                  {formatDate(invitation_events[0]?.date)}
                </motion.p>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUpVariant}
                  className="mt-6 border border-[#e8d3c3] rounded-full px-5 py-1 text-[10px] uppercase tracking-widest text-[#b89c7a] font-semibold bg-white/40"
                >
                  Save The Date
                </motion.div>
              </div>
            </section>

            {/* 2. MUSLIM GREETING & VERSE */}
            <section className="py-20 px-8 text-center bg-white/40 backdrop-blur-xs border-y border-[#e8d3c3]/50">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="flex flex-col items-center gap-6"
              >
                <h3 className="font-serif text-lg font-bold text-[#3E3E3E]">
                  Assalamu'alaikum Wr. Wb.
                </h3>

                <Text
                  size="xs"
                  className="text-slate-600 leading-relaxed max-w-xs font-medium"
                >
                  Tanpa mengurangi rasa hormat, kami mengundang
                  Bapak/Ibu/Saudara/i serta kerabat sekalian untuk menghadiri
                  acara pernikahan kami.
                </Text>
              </motion.div>
            </section>

            {/* 3. MEMPELAI PROFILE (Groom & Bride details) */}
            <section className="py-24 px-8 flex flex-col gap-16 text-center">
              {/* GROOM ROW */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="flex flex-col items-center gap-4"
              >
                {/* Photo Frame Arch */}
                <div className="relative w-48 h-60 border border-[#e8d3c3] p-1.5 rounded-t-full bg-white/30 overflow-hidden shadow-sm">
                  <div className="w-full h-full rounded-t-full overflow-hidden relative">
                    <img
                      src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/24NN074-2-e1725507384463-1.jpg"
                      alt="Groom Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 mt-2">
                  <h3 className="font-serif text-2xl font-bold text-[#3E3E3E]">
                    {invitation_details?.groomName || "Habib Yulianto"}
                  </h3>
                  <Text size="xs" className="text-gray-500 font-serif italic">
                    Putra Kedua dari Bapak M. Dawam & Ibu (Almh) Ibu Dewi
                    Sudarwati
                  </Text>
                </div>
              </motion.div>

              {/* Decorative separator flower */}
              <div className="w-20 h-20 mx-auto opacity-70 pointer-events-none">
                <img
                  src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/TEMA-06-BUNGA-4-1-1.webp"
                  alt="Separator"
                  className="w-full h-full object-contain"
                />
              </div>

              {/* BRIDE ROW */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="flex flex-col items-center gap-4"
              >
                {/* Photo Frame Arch */}
                <div className="relative w-48 h-60 border border-[#e8d3c3] p-1.5 rounded-t-full bg-white/30 overflow-hidden shadow-sm">
                  <div className="w-full h-full rounded-t-full overflow-hidden relative">
                    <img
                      src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/24NN074-1-e1725507410404-1.jpg"
                      alt="Bride Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 mt-2">
                  <h3 className="font-serif text-2xl font-bold text-[#3E3E3E]">
                    {invitation_details?.brideName || "Adiba Putri Syakila"}
                  </h3>
                  <Text size="xs" className="text-gray-500 font-serif italic">
                    Putri Pertama dari Bapak Anas Rifai & Ibu Kholifah
                  </Text>
                </div>
              </motion.div>
            </section>

            {/* 4. LOVE STORY TIMELINE */}
            <section className="py-24 px-8 bg-white/20 border-y border-[#e8d3c3]/40">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="text-center mb-10"
              >
                <h3 className="font-serif text-2xl font-bold text-[#3E3E3E]">
                  Perjalanan Cerita Kami
                </h3>
                <div className="w-10 h-[1.5px] bg-[#e8d3c3] mx-auto mt-2"></div>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="border-l border-[#e8d3c3] pl-6 ml-4 space-y-8 text-left"
              >
                <div className="relative">
                  <div className="absolute -left-[31px] top-1.5 w-4.5 h-4.5 rounded-full bg-[#b89c7a] border-4 border-white"></div>
                  <h4 className="font-serif font-bold text-base text-[#3E3E3E]">
                    Awal Ceria
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Berawal dari pertemuan sederhana, kami saling mengenal dan
                    mulai berbagi banyak cerita. Tanpa disadari, kebersamaan itu
                    tumbuh menjadi rasa nyaman yang semakin kuat dari hari ke
                    hari.
                  </p>
                </div>
              </motion.div>
            </section>

            {/* 5. WEDDING EVENTS SECTION */}
            <section
              className="py-24 px-8 text-center bg-cover bg-center text-white relative"
              style={{
                backgroundImage:
                  "url('https://inv.punakawandigital.id/wp-content/uploads/2026/06/BAHAN-TEMA-06-ACARA-2-scaled-1-1-3-1.jpg')",
              }}
            >
              <div className="absolute inset-0 bg-[#3E3E3E]/70 backdrop-blur-xs pointer-events-none"></div>

              <div className="relative z-10 flex flex-col gap-12">
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUpVariant}
                >
                  <h3 className="font-serif text-2xl font-bold">
                    Detail Acara
                  </h3>
                  <div className="w-10 h-[1.5px] bg-white/40 mx-auto mt-2"></div>
                </motion.div>

                {/* Event Cards loop */}
                {invitation_events.map((evt) => (
                  <motion.div
                    key={evt.id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeUpVariant}
                    className="bg-[#FCF9F2] text-[#3E3E3E] p-6 rounded-3xl border border-[#e8d3c3] shadow-md flex flex-col gap-4 text-center items-center"
                  >
                    <span className="font-serif font-bold text-lg text-[#b89c7a] border-b border-[#e8d3c3] pb-1">
                      {evt.eventName}
                    </span>

                    <div className="flex flex-col gap-2 mt-2">
                      <div className="flex items-center justify-center gap-2 text-xs">
                        <CalendarDays size={14} className="text-[#b89c7a]" />
                        <span>{formatDate(evt.date)}</span>
                      </div>
                      <div className="flex items-center justify-center gap-2 text-xs">
                        <Clock size={14} className="text-[#b89c7a]" />
                        <span>
                          {evt.startTime}{" "}
                          {evt.endTime ? `s.d. ${evt.endTime}` : "s.d. Selesai"}{" "}
                          {evt.timezone || "WIB"}
                        </span>
                      </div>
                      <div className="flex items-start justify-center gap-2 text-xs max-w-xs mt-1">
                        <MapPin
                          size={14}
                          className="text-[#b89c7a] shrink-0 mt-0.5"
                        />
                        <div className="flex flex-col">
                          <span className="font-bold">{evt.placeName}</span>
                          {evt.address && (
                            <span className="text-[10px] text-gray-500 leading-normal mt-0.5">
                              {evt.address}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button
                      component="a"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(evt.placeName + " " + (evt.address || ""))}`}
                      target="_blank"
                      size="xs"
                      color="#b89c7a"
                      radius="xl"
                      className="mt-2 bg-[#b89c7a] hover:bg-[#a68a68]"
                    >
                      Lihat Lokasi
                    </Button>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* 6. VIRTUAL STREAMING */}
            <section className="py-20 px-8 text-center bg-white/30 border-y border-[#e8d3c3]/40">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="flex flex-col items-center gap-4"
              >
                <Tv size={24} className="text-[#b89c7a]" />
                <h3 className="font-serif text-lg font-bold text-[#3E3E3E]">
                  Live Streaming
                </h3>
                <Text
                  size="xs"
                  className="text-slate-600 leading-relaxed max-w-xs"
                >
                  Kami mengundang Bapak/Ibu/Saudara/i untuk menyaksikan
                  pernikahan kami secara virtual yang disiarkan langsung melalui
                  media sosial di bawah ini.
                </Text>

                <Button
                  size="sm"
                  radius="xl"
                  color="#b89c7a"
                  className="mt-2 bg-[#b89c7a] hover:bg-[#a68a68]"
                  component="a"
                  href="#"
                  target="_blank"
                >
                  Join Streaming
                </Button>
              </motion.div>
            </section>

            {/* 7. GALLERY PHOTOS */}
            <section className="py-24 px-8 bg-[#FCF9F2]">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="text-center mb-10"
              >
                <h3 className="font-serif text-2xl font-bold text-[#3E3E3E]">
                  Galeri Foto
                </h3>
                <div className="w-10 h-[1.5px] bg-[#e8d3c3] mx-auto mt-2"></div>
              </motion.div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  "https://inv.punakawandigital.id/wp-content/uploads/2026/06/24NN074-1-e1725507410404-1.jpg",
                  "https://inv.punakawandigital.id/wp-content/uploads/2026/06/24NN074-2-e1725507384463-1.jpg",
                  "https://inv.punakawandigital.id/wp-content/uploads/2026/06/24NN074-5-e1725507303726-1.jpg",
                  "https://inv.punakawandigital.id/wp-content/uploads/2026/06/24NN074-5-1-1.jpg",
                ].map((imgUrl, idx) => (
                  <motion.div
                    key={idx}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeUpVariant}
                    className="border border-[#e8d3c3] p-1 rounded-2xl overflow-hidden bg-white shadow-xs"
                  >
                    <div className="relative aspect-square w-full rounded-xl overflow-hidden">
                      <img
                        src={imgUrl}
                        alt="Gallery item"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Verses Quran */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="mt-12 px-4 text-center z-10"
              >
                <Heart size={16} className="text-[#b89c7a]/60 mx-auto mb-4" />
                <Text
                  size="xs"
                  className="font-serif italic text-slate-600 leading-relaxed"
                >
                  “Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia
                  menciptakan pasangan-pasangan untukmu dari jenismu sendiri,
                  agar kamu cenderung dan merasa tenteram kepadanya, dan Dia
                  menjadikan di antaramu rasa kasih dan sayang. Sesungguhnya
                  pada yang demikian itu benar-benar terdapat tanda-tanda
                  (kebesaran Allah) bagi kaum yang berpikir.”
                </Text>
                <Text
                  size="xs"
                  fw={700}
                  className="text-[#b89c7a] mt-3 uppercase tracking-widest"
                >
                  (QS. Ar-Rum : 21)
                </Text>
              </motion.div>
            </section>

            {/* 8. AMPLOPH DIGITAL (Kado Cashless) */}
            <section className="py-24 px-8 bg-white/20 border-y border-[#e8d3c3]/40 text-center">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="flex flex-col items-center gap-6"
              >
                <h3 className="font-serif text-2xl font-bold text-[#3E3E3E]">
                  Amplop Digital
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed max-w-xs">
                  Doa restu Anda merupakan karunia yang sangat berarti bagi
                  kami, dan jika memberi adalah ungkapan tanda kasih, Anda dapat
                  memberi kado secara cashless.
                </p>

                {/* ATM Card Frame Design */}
                <div
                  className="w-full max-w-[300px] aspect-[1.586/1] bg-cover bg-center rounded-2xl border border-white/50 p-5 text-white flex flex-col justify-between text-left relative shadow-lg overflow-hidden"
                  style={{
                    backgroundImage:
                      "url('https://inv.punakawandigital.id/wp-content/uploads/2026/06/bg-bank-1-1-3-1-1-2.webp')",
                  }}
                >
                  <div className="absolute inset-0 bg-black/10 pointer-events-none"></div>

                  <div className="flex justify-between items-start z-10">
                    <img
                      src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/BCA_5770.webp"
                      alt="BCA Logo"
                      className="h-6 object-contain"
                    />
                    <img
                      src="https://inv.punakawandigital.id/wp-content/uploads/2026/06/chip-atm-1-2-1-1-1-3-1-1.png"
                      alt="ATM Chip"
                      className="h-8 object-contain"
                    />
                  </div>

                  <div className="z-10 mt-4">
                    <Text className="font-mono text-base tracking-[0.2em] font-semibold text-white/90">
                      0239 8892 0112
                    </Text>
                    <Text
                      size="xs"
                      className="uppercase tracking-widest text-white/70 mt-1 font-semibold"
                    >
                      A.N. Habib Yulianto
                    </Text>
                  </div>

                  <div className="flex justify-end z-10">
                    <CopyButton value="023988920112" timeout={2000}>
                      {({ copied, copy }) => (
                        <Tooltip
                          label={copied ? "Copied" : "Copy Account"}
                          withArrow
                          position="top"
                        >
                          <Button
                            onClick={copy}
                            size="xs"
                            radius="xl"
                            color={copied ? "teal" : "white"}
                            variant="white"
                            className="bg-white/90 hover:bg-white text-slate-800 font-semibold"
                            leftSection={
                              copied ? (
                                <Check size={12} className="text-teal-600" />
                              ) : (
                                <Copy size={12} className="text-slate-800" />
                              )
                            }
                          >
                            {copied ? "Berhasil Disalin" : "Salin Rekening"}
                          </Button>
                        </Tooltip>
                      )}
                    </CopyButton>
                  </div>
                </div>
              </motion.div>
            </section>

            {/* 9. RSVP / WISHES BOARD */}
            <section className="py-24 px-8 bg-[#FCF9F2]">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="text-center mb-10"
              >
                <h3 className="font-serif text-2xl font-bold text-[#3E3E3E]">
                  Ucapan & Doa Restu
                </h3>
                <div className="w-10 h-[1.5px] bg-[#e8d3c3] mx-auto mt-2"></div>
              </motion.div>

              {/* Form Card */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="bg-white p-6 rounded-3xl border border-[#e8d3c3] shadow-xs mb-8"
              >
                <form
                  onSubmit={handleRsvpSubmit}
                  className="space-y-4 text-left font-sans"
                >
                  <TextInput
                    label="Nama Lengkap"
                    placeholder="Masukkan nama Anda"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    radius="md"
                    styles={{
                      input: { backgroundColor: "#FCF9F2" },
                    }}
                  />
                  <Textarea
                    label="Doa Restu"
                    placeholder="Tuliskan ucapan & doa restu Anda..."
                    rows={4}
                    value={rsvpWish}
                    onChange={(e) => setRsvpWish(e.target.value)}
                    radius="md"
                    styles={{
                      input: { backgroundColor: "#FCF9F2" },
                    }}
                  />
                  <Button
                    type="submit"
                    fullWidth
                    color="#b89c7a"
                    radius="xl"
                    leftSection={<Send size={14} />}
                    className="bg-[#b89c7a] hover:bg-[#a68a68]"
                  >
                    Kirim Ucapan
                  </Button>
                </form>
              </motion.div>

              {/* Live wishes scroll area */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="space-y-4 max-h-[350px] overflow-y-auto pr-2 text-left"
              >
                {wishes.map((w, idx) => (
                  <div
                    key={idx}
                    className="bg-white/60 p-4 rounded-2xl border border-[#e8d3c3]/50"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-serif font-bold text-xs text-[#3E3E3E]">
                        {w.name}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {w.date}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-normal">
                      {w.wish}
                    </p>
                  </div>
                ))}
              </motion.div>
            </section>

            {/* Footer watermarking */}
            <div className="w-full py-8 text-center bg-[#FCF9F2] border-t border-[#e8d3c3]/30 z-10 relative">
              <Text
                size="10px"
                className="uppercase tracking-[4px] text-[#b89c7a] font-semibold"
              >
                Undangin.studio
              </Text>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
