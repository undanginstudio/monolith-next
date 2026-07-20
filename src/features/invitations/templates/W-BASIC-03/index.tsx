"use client";

import React, { useState } from "react";
import {
  Text,
  Title,
  Container,
  Stack,
  Card,
  Button,
  TextInput,
  Textarea,
  Badge,
  Notification,
  Box,
  Group,
  SimpleGrid,
  Timeline,
  Divider,
  ActionIcon,
} from "@mantine/core";
import {
  MapPin,
  CalendarDays,
  Clock,
  Heart,
  Send,
  PlayCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type {
  Invitation,
  InvitationDetail,
  InvitationEvent,
} from "@/server/schema/invitations";
import CurtainCanvas from "./curtainCanvas";
import GrassCanvas from "./grassCanvas";
import FlyingInsects from "./flyingInsects";
import FlyingBirds from "./fliyingBird";
import FlowerLoader from "./flowerLoader";

/** Loose accessor type for fields not yet in the generated schema types. */
type AnyRecord = Record<string, unknown>;
const str = (v: unknown, fallback = ""): string =>
  typeof v === "string" ? v : fallback;

export interface TemplateProps {
  invitation: Invitation;
  invitation_details: InvitationDetail | null;
  invitation_events: InvitationEvent[];
}

/* ============================================================
    ASSETS — paste generated image URLs here.
    Each key is commented with the EXACT prompt name/number from
    the "Prompt Asset Wedding Invitation" reference doc — generate
    that prompt in Gemini, then drop the resulting image URL below.
    Leave a slot "" (empty) and that section falls back to a plain
    color block, so the page never breaks while assets are pending.
    ============================================================ */
const ASSETS = {
  // #1 — Header Hero Image (pagoda + floral frame)
  headerHero: "/assets/images/royal-java/pendopo7.png",
  backgroundHero: "/assets/images/royal-java/backgroundvertical.png",
  grassHeroLeft: "/assets/images/royal-java/bunga-matahari.png",
  grassHeroRight: "/assets/images/royal-java/bunga-matahari.png",
  wayangHeroLeft: "/assets/images/royal-java/wayang-kiri.png",
  wayangHeroRight: "/assets/images/royal-java/wayang-kanan.png",

  // #2 — center Botanical Border
  centerBorder: "/assets/images/royal-java/bunga4.png",

  // #3 — Gold Oval Portrait Frame (used twice, once per portrait)
  ovalFrame: "/assets/images/royal-java/frame-photo.png",

  // #5 — Divider Ornamen Kecil (small flower + branch divider)
  dividerOrnament: "/assets/images/royal-java/ornamen2.png",

  // #6 — Photo Frame Section Decoration (corner florals around gallery photo)
  galleryCornerOrnament: "/assets/images/royal-java/galleryCornerOrnament.png",

  // #7 — Timeline icons: rings / joglo house / heart (three-icon set)
  timelineIconRings: "/assets/images/royal-java/timelineIconRings.png",
  timelineIconHouse: "/assets/images/royal-java/timelineIconHouse.png",
  timelineIconHeart: "/assets/images/royal-java/timelineIconHeart.png",

  // #8 — Event icons: Akad Nikah (rings) / Resepsi (bouquet)
  eventIconAkad: "/assets/images/royal-java/eventIconAkad.png",
  eventIconResepsi: "/assets/images/royal-java/eventIconResepsi.png",

  // #9 — Background Texture Panel (vintage paper, full-page backdrop)
  backgroundTexture: "/assets/images/royal-java/background1.png",

  // #10 — Kaligrafi Arab Panel Background (dark green verse panel)
  versePanel: "/assets/images/royal-java/kutipan.png",

  // #11 — Countdown / Save the Date Badge (decorative frame behind the date)
  saveTheDateBadge: "/assets/images/royal-java/countdown.png",

  // #12 — Event/RSVP icons: envelope (RSVP) / play button (live streaming)
  iconRsvp: "/assets/images/royal-java/iconRsvp.png",
  iconLiveStreaming: "/assets/images/royal-java/iconLiveStreaming.png",

  // #13 — Corner Flourish Ornament (small gold corner accent, used in footer)
  cornerFlourish: "/assets/images/royal-java/ornamen1.png",

  // #15 — Rangkaian Bunga Melati Utuh (jasmine garland, footer accent)
  jasmineGarland: "/assets/images/royal-java/melati-kalung.png",

  // #20 — Gunungan Wayang (signature ornamental mark — used as the page's
  // one memorable flourish, echoing the Javanese motif in the footer)
  gunungan: "/assets/images/royal-java/gunungan.png",
  payung: "/assets/images/royal-java/payung.png",

  // #26 — Gorden Sisi Kiri (left side curtain panel)
  curtainLeft: "/assets/images/royal-java/curtain1.png",
  // #27 — Gorden Sisi Kanan (right side curtain panel)
  curtainRight: "/assets/images/royal-java/curtain2.png",

  // Real couple photography — NOT AI-generated, upload directly
  groomPortrait: "",
  bridePortrait: "",
  preWeddingMain: "",
  preWeddingThumbs: [] as string[],
};

/* ------------------------------------------------------------
    DESIGN TOKENS
    Deep sage/forest green + antique gold on warm ivory, echoing
    the jasmine-and-pagoda botanical illustration set. Display
    type is a tall condensed serif (Cormorant); body copy sits in
    a warmer old-style serif (EB Garamond) for legibility.
    ------------------------------------------------------------- */
const COLORS = {
  ivory: "#F7F1E4",
  paper: "#FBF7EC",
  forest: "#2F3B2C",
  forestDeep: "#22301F",
  gold: "#B08D57",
  goldSoft: "#D9C48F",
  ink: "#3A3A32",
};

function InstagramGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

/* ------------------------------------------------------------
    LIGHT EFFECTS — pure CSS/SVG, no extra image assets needed.
    SunRays: soft god-rays fanning down from the top of the hero.
    PathGlow: a warm pool of light over the path leading to the
    pendopo, so the walkway reads as sunlit.
    Both use mix-blend-mode: screen so they lift the highlights
    of whatever illustration sits underneath instead of washing
    it out with a flat overlay.

    Tuning notes (halus tapi tetap terlihat):
    - spread diperlebar di semua layer supaya badan ray gemuk,
        bukan garis tipis runcing.
    - blur radius dinaikkan signifikan (blurHeavy 12→20,
        blurLight 1.4→6) supaya tepi polygon melebur, tidak
        kelihatan seperti segitiga tajam.
    - opacity puncak sedikit diturunkan supaya tidak "membakar"
        ilustrasi di baliknya, dan animasi accent diperlambat
        (4.5s→7s) supaya terasa seperti cahaya matahari asli,
        bukan flicker lampu disko.
    ------------------------------------------------------------- */
type Ray = {
  angle: number;
  spread: number;
  length: number;
  opacity: number;
};

const toRad = (d: number) => (d * Math.PI) / 180;
const APEX_X = 500;
const APEX_Y = 0;

function point(angle: number, length: number): [number, number] {
  const rad = toRad(angle);
  return [APEX_X + length * Math.sin(rad), APEX_Y + length * Math.cos(rad)];
}

function rayPoints(r: Ray): string {
  const [lx, ly] = point(r.angle - r.spread, r.length);
  const [rx, ry] = point(r.angle + r.spread, r.length);
  return `${APEX_X},${APEX_Y} ${lx},${ly} ${rx},${ry}`;
}

// LAYER 1 — badan cahaya lebar, blur berat, gerak paling lambat (jauh/background)
const RAYS_SOFT: Ray[] = [
  { angle: -60, spread: 10, length: 340, opacity: 0.3 },
  { angle: -38, spread: 9, length: 380, opacity: 0.36 },
  { angle: -14, spread: 11, length: 320, opacity: 0.28 },
  { angle: 10, spread: 9, length: 370, opacity: 0.34 },
  { angle: 34, spread: 10, length: 330, opacity: 0.3 },
  { angle: 56, spread: 9, length: 350, opacity: 0.28 },
];

// LAYER 2 — ray utama, tebal dengan tepi lembut (medium speed)
const RAYS_SHARP: Ray[] = [
  { angle: -51, spread: 3.6, length: 540, opacity: 0.5 },
  { angle: -33, spread: 3, length: 580, opacity: 0.56 },
  { angle: -17, spread: 4, length: 500, opacity: 0.42 },
  { angle: -2, spread: 3.2, length: 560, opacity: 0.54 },
  { angle: 14, spread: 3.6, length: 520, opacity: 0.46 },
  { angle: 31, spread: 3, length: 590, opacity: 0.52 },
  { angle: 49, spread: 4.2, length: 490, opacity: 0.43 },
];

// LAYER 3 — ray aksen, lebih lebar tapi tetap paling terang
const RAYS_ACCENT: Ray[] = [
  { angle: -44, spread: 1.4, length: 470, opacity: 0.58 },
  { angle: -9, spread: 1.2, length: 510, opacity: 0.64 },
  { angle: 23, spread: 1.4, length: 450, opacity: 0.55 },
  { angle: 41, spread: 1.2, length: 430, opacity: 0.48 },
];

// LAYER 4 — partikel debu, drift halus
const DUST = [
  { angle: -46, dist: 260, r: 2.2, delay: 0 },
  { angle: -28, dist: 400, r: 1.6, delay: -1.2 },
  { angle: -12, dist: 200, r: 2, delay: -2.4 },
  { angle: 5, dist: 340, r: 1.8, delay: -0.6 },
  { angle: 20, dist: 460, r: 1.4, delay: -3 },
  { angle: 37, dist: 280, r: 2.4, delay: -1.8 },
  { angle: 48, dist: 380, r: 1.6, delay: -2.6 },
];

function SunRays() {
  return (
    <Box
      style={{
        position: "absolute",
        top: "-15%",
        left: "50%",
        width: "170%",
        height: "85%",
        transform: "translateX(-50%)",
        pointerEvents: "none",
        zIndex: 0,
        mixBlendMode: "screen",
      }}
    >
      <svg
        viewBox="0 0 1000 600"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <radialGradient
            id="rayFade"
            cx="500"
            cy="0"
            r="600"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="rgba(255,255,250,1)" />
            <stop offset="35%" stopColor="rgba(255,246,215,0.75)" />
            <stop offset="100%" stopColor="rgba(255,235,190,0)" />
          </radialGradient>
          <filter id="blurHeavy" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="blurLight" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
          <filter id="blurDust" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.8" />
          </filter>
          <radialGradient id="coreFade" cx="50%" cy="0%" r="60%">
            <stop offset="0%" stopColor="rgba(255,255,250,1)" />
            <stop offset="35%" stopColor="rgba(255,248,220,0.7)" />
            <stop offset="100%" stopColor="rgba(255,235,190,0)" />
          </radialGradient>
        </defs>

        {/* Layer 1: background wash, paling lambat — kerlip halus per-ray */}
        <g filter="url(#blurHeavy)">
          {RAYS_SOFT.map((r, i) => (
            <polygon
              key={i}
              points={rayPoints(r)}
              fill="url(#rayFade)"
              style={
                {
                  "--op-min": r.opacity * 0.7,
                  "--op-max": r.opacity,
                  opacity: r.opacity,
                  animation: `rjRayFlicker ${16 + i * 2.4}s ease-in-out infinite`,
                  animationDelay: `${-i * 2.8}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </g>

        {/* Layer 2: ray utama — kerlip lebih kontras, jadi jelas kelihatan */}
        <g filter="url(#blurLight)">
          {RAYS_SHARP.map((r, i) => (
            <polygon
              key={i}
              points={rayPoints(r)}
              fill="url(#rayFade)"
              style={
                {
                  "--op-min": r.opacity * 0.35,
                  "--op-max": r.opacity,
                  opacity: r.opacity,
                  animation: `rjRayFlicker ${8 + i * 1.1}s ease-in-out infinite`,
                  animationDelay: `${-i * 1.1}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </g>

        {/* Layer 3: ray aksen — kerlip paling cepat & paling kontras, paling depan */}
        <g filter="url(#blurLight)">
          {RAYS_ACCENT.map((r, i) => (
            <polygon
              key={i}
              points={rayPoints(r)}
              fill="url(#rayFade)"
              style={
                {
                  "--op-min": r.opacity * 0.25,
                  "--op-max": r.opacity,
                  opacity: r.opacity,
                  animation: `rjRayFlicker ${5 + i * 0.8}s ease-in-out infinite`,
                  animationDelay: `${-i * 0.8}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </g>

        {/* Layer 4: partikel debu melayang */}
        <g filter="url(#blurDust)">
          {DUST.map((d, i) => {
            const [x, y] = point(d.angle, d.dist);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={d.r}
                fill="rgba(255,250,230,0.8)"
                style={{
                  animation: "rjDustDrift 6s ease-in-out infinite",
                  animationDelay: `${d.delay}s`,
                  transformOrigin: `${x}px ${y}px`,
                }}
              />
            );
          })}
        </g>

        {/* Core flare */}
        <ellipse
          cx="500"
          cy="-20"
          rx="220"
          ry="140"
          fill="url(#coreFade)"
          filter="url(#blurHeavy)"
          style={{
            transformOrigin: "50% 0%",
            transformBox: "view-box",
            animation: "rjCorePulse 5s ease-in-out infinite",
          }}
        />
      </svg>
    </Box>
  );
}

/* ------------------------------------------------------------
    MIST VEIL — kabut lembut yang menyapu di depan/sekitar pendopo.
    Beberapa blob elips blur berat ditumpuk, masing-masing dengan
    kecepatan & fase drift berbeda, sehingga kabut TIDAK diam
    menutupi pendopo, melainkan terus "bernapas" — menebal sesaat
    (menyembunyikan), lalu menipis & bergeser (menyingkap) — efek
    seolah kabut sengaja membuka tirai untuk memperlihatkan pendopo
    yang cantik di baliknya, lalu menutup lagi perlahan.

    Pure SVG + CSS, tanpa aset gambar tambahan.
    ------------------------------------------------------------- */
type FogBlob = {
  cx: number; // posisi horizontal, dalam persen viewBox (0-100)
  cy: number; // posisi vertikal, dalam persen viewBox (0-100)
  rx: number;
  ry: number;
  opacity: number;
  duration: number; // detik, makin besar makin lambat/jauh
  delay: number;
  drift: number; // seberapa jauh blob bergeser horizontal (dalam %)
  variant: "a" | "b"; // 2 pola gerak berbeda supaya tidak seragam
};

// Ditempatkan mengelilingi & sedikit menutupi area pendopo (tengah-bawah
// hero). cy lebih besar = lebih rendah/dekat tanah.
const FOG_BLOBS: FogBlob[] = [
  {
    cx: 38,
    cy: 64,
    rx: 26,
    ry: 11,
    opacity: 0.34,
    duration: 24,
    delay: 0,
    drift: 7,
    variant: "a",
  },
  {
    cx: 55,
    cy: 68,
    rx: 30,
    ry: 12,
    opacity: 0.4,
    duration: 30,
    delay: -8,
    drift: 9,
    variant: "b",
  },
  {
    cx: 68,
    cy: 62,
    rx: 24,
    ry: 10,
    opacity: 0.3,
    duration: 21,
    delay: -14,
    drift: 6,
    variant: "a",
  },
];

function MistVeil() {
  return (
    <Box
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 1, // di atas gambar pendopo, di bawah teks/konten
        mixBlendMode: "normal",
      }}
    >
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <filter id="fogBlurSoft" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          {/* Abu-hijau pudar, senada dengan palet hutan — bukan putih
              terang, supaya kabut terasa menyatu, bukan seperti asap
              atau susu di atas ilustrasi. */}
          <radialGradient id="fogFade" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="rgba(214,221,200,0.85)" />
            <stop offset="60%" stopColor="rgba(214,221,200,0.4)" />
            <stop offset="100%" stopColor="rgba(214,221,200,0)" />
          </radialGradient>
        </defs>
        <g filter="url(#fogBlurSoft)">
          {FOG_BLOBS.map((b, i) => (
            <ellipse
              key={i}
              cx={b.cx}
              cy={b.cy}
              rx={b.rx}
              ry={b.ry}
              fill="url(#fogFade)"
              style={
                {
                  "--fog-op-min": b.opacity * 0.25,
                  "--fog-op-max": b.opacity,
                  "--fog-drift": `${b.drift}%`,
                  opacity: b.opacity,
                  transformOrigin: `${b.cx}% ${b.cy}%`,
                  transformBox: "fill-box",
                  animation: `rjFogDrift${b.variant === "a" ? "A" : "B"} ${b.duration}s ease-in-out infinite`,
                  animationDelay: `${b.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </g>
      </svg>
    </Box>
  );
}

export function WBasic03({
  invitation,
  invitation_details,
  invitation_events,
}: TemplateProps) {
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpWish, setRsvpWish] = useState("");
  const [rsvpAttending, setRsvpAttending] = useState<"yes" | "no" | null>(null);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [activeThumb, setActiveThumb] = useState(0);

  const inv = invitation as unknown as AnyRecord;
  const det = invitation_details as unknown as AnyRecord | null;

  const groomName = str(inv?.groom_name, "Ahmad Sauqi");
  const brideName = str(inv?.bride_name, "Nur Azizah");
  const groomNickname = str(inv?.groom_nickname, groomName.split(" ")[0]);
  const brideNickname = str(inv?.bride_nickname, brideName.split(" ")[0]);
  const groomParents = str(
    det?.groom_parents,
    "Bapak Lorem Ipsum & Ibu Dolor Sit Amet",
  );
  const brideParents = str(
    det?.bride_parents,
    "Bapak Lorem Ipsum & Ibu Dolor Sit Amet",
  );
  const weddingDate = str(inv?.wedding_date, "2026-08-22");
  const groomInstagram = str(inv?.groom_instagram);
  const brideInstagram = str(inv?.bride_instagram);

  const formatLongDate = (d: string | null | Date) => {
    if (!d) return "—";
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

  type TimelineEventItem = {
    id?: string | number;
    title: string;
    time?: string;
  };

  const fallbackEvents: TimelineEventItem[] = [
    { id: "akad", title: "Opening Gate Resepsi", time: "10.00" },
    { id: "entrance", title: "Grand Entrance Pengantin", time: "11.45 WIB" },
    { id: "sambutan", title: "Sambutan Keluarga", time: "11.50 WIB" },
    { id: "toast", title: "Prosesi Toast & Potong Kue", time: "12.00 WIB" },
    { id: "hiburan", title: "Hiburan & Ramah Tamah", time: "12.30 WIB" },
    { id: "penutup", title: "Penutupan Acara", time: "13.00 WIB" },
  ];

  const events: TimelineEventItem[] =
    invitation_events && invitation_events.length > 0
      ? (invitation_events as unknown as TimelineEventItem[])
      : fallbackEvents;

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName || !rsvpAttending) return;
    setRsvpSent(true);
    setRsvpName("");
    setRsvpWish("");
    setRsvpAttending(null);
  };

  const dressColors = ["#3F4A34", "#7C8B5C", "#C9B37E", "#EDE3CE", "#5C4A3A"];

  // Gallery only renders when at least one real photo has been provided —
  // prevents the empty dashed-box / broken-image placeholder from showing.
  const hasGalleryPhotos =
    Boolean(ASSETS.preWeddingMain) || ASSETS.preWeddingThumbs.length > 0;
  const thumbs = hasGalleryPhotos
    ? ASSETS.preWeddingThumbs.length > 0
      ? ASSETS.preWeddingThumbs
      : [ASSETS.preWeddingMain]
    : [];

  return (
    <Box
      style={{
        backgroundColor: COLORS.paper,
        backgroundImage: ASSETS.backgroundTexture
          ? `url(${ASSETS.backgroundTexture})`
          : undefined,
        backgroundSize: "cover",
        fontFamily: "'EB Garamond', Georgia, serif",
        color: COLORS.ink,
        position: "relative",
        overflow: "hidden",
      }}
    >
        <FlowerLoader />
      {/* Decorative side curtains — sit absolutely, ignore on mobile */}
      <CurtainCanvas src={ASSETS.curtainLeft} side="left" />
      <CurtainCanvas src={ASSETS.curtainRight} side="right" />

      {/* ============ HERO ============ */}
      <Box
        className="rj-hero"
        style={{
          backgroundImage: ASSETS.backgroundHero
            ? `url(${ASSETS.backgroundHero})`
            : undefined,
          backgroundColor: ASSETS.backgroundHero ? undefined : COLORS.ivory,
          backgroundSize: "cover",
          backgroundPosition: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          textAlign: "center",
          paddingTop: "clamp(10rem, 55vh, 24rem)",
          position: "relative",
          overflow: "hidden", // supaya rumput yang sedikit lebih lebar dari layar tidak bikin scrollbar
        }}
      >
        {/* Sunlight effects — sit above the background, below pagoda/wayang */}
        <SunRays />

        {/* Wrapper full-cover pagoda (tidak berubah) */}
        <Box
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingTop: "20vh",
            pointerEvents: "none",
            zIndex: 0,
          }}
        >
          <FlyingInsects
            insects={[
              {
                src: [
                  "/assets/images/royal-java/kupu-kupu1.png",
                  "/assets/images/royal-java/kupu-kupu2.png",
                  "/assets/images/royal-java/kupu-kupu3.png",
                ], // atau ["/butterfly-open.png", "/butterfly-closed.png"]
                count: 5,
                width: 26,
                speed: 1.4,
                wanderiness: 0.3, // kupu-kupu: meliuk banyak
                flapFPS: 8,
              },
              {
                src: [
                  "/assets/images/royal-java/capung1.png",
                  "/assets/images/royal-java/capung2.png",
                  "/assets/images/royal-java/capung3.png",
                ],
                count: 5,
                width: 26,
                speed: 1.4,
                wanderiness: 0.3, // capung: lebih lurus & gesit
                flapFPS: 8, // kepakan lebih cepat
              },
            ]}
          />

          <FlyingBirds
            birds={[
              {
                src: [
                  "/assets/images/royal-java/burung1.png", // frame 0 = pose hinggap
                  "/assets/images/royal-java/burung2.png",
                  "/assets/images/royal-java/burung3.png",
                  "/assets/images/royal-java/burung4.png",
                  "/assets/images/royal-java/burung5.png",
                  "/assets/images/royal-java/burung6.png",
                  "/assets/images/royal-java/burung7.png",
                  "/assets/images/royal-java/burung8.png",
                ],
                count: 2,
                width: 32,
                speed: 1.1,
                wanderiness: 0.35,
                flapFPS: 12,
                facingDirection: "left",
                area: { top: 0.05, bottom: 0.55 }, // area terbang bebas: langit sampai atap
                perchSpots: [
                  { x: 0.5, y: 0.42 }, // kira-kira di puncak/atap pendopo
                ],
                perchCheckIntervalMs: [5000, 10000], // tiap 5-10 detik cek kesempatan hinggap
                perchChance: 0.5, // 50% kemungkinan beneran hinggap
                perchDurationMs: [700, 1500], // diam 0.7-1.5 detik pas hinggap
              },
            ]}
          />

          {ASSETS.headerHero && (
            <Box
              component="img"
              src={ASSETS.headerHero}
              alt="Pagoda"
              style={{
                width: "clamp(300px, 75vw, 560px)",
                maxWidth: "95vw",
                height: "auto",
              }}
            />
          )}

          {/* Kabut yang menyapu di depan pendopo — menebal & menipis
              bergantian, seolah membuka tirai untuk menyingkap pendopo */}
          <MistVeil />
        </Box>

        {/* ====== RUMPUT DI BAGIAN BAWAH ====== */}
        <GrassCanvas
          src={ASSETS.grassHeroRight} // aset yang ada bunganya
          align="right"
          mirror
        />
        <GrassCanvas
          src={ASSETS.grassHeroRight} // aset yang sama, tanpa mirror
          align="left"
        />

        <Box
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem 1.5rem",
            zIndex: 2, // konten teks di atas rumput
          }}
        ></Box>
      </Box>

      {/* ============ VERSE / QUOTE PANEL ============ */}
      <Container
        size="sm"
        py={{ base: 36, sm: 60 }}
        px={{ base: 20, sm: "md" }}
      >
        <Box
          style={{
            position: "relative",
            backgroundColor: ASSETS.versePanel ? "transparent" : COLORS.forest,
            backgroundImage: ASSETS.versePanel
              ? `url(${ASSETS.versePanel})`
              : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
            borderRadius: 18,
            overflow: "hidden",
          }}
        >
          {/* Dark scrim so Arabic text & translation stay legible over any
                background image, regardless of the illustration underneath */}
          {ASSETS.versePanel && (
            <Box
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(15,20,12,0.55) 0%, rgba(15,20,12,0.65) 100%)",
              }}
            />
          )}
          <Box
            style={{
              position: "relative",
              zIndex: 1,
              padding: "clamp(1.75rem, 6vw, 2.5rem) clamp(1.25rem, 5vw, 2rem)",
              textAlign: "center",
              color: "#FFFFFF",
            }}
          >
            <Text
              size="xl"
              mb="sm"
              style={{
                fontFamily: "'Amiri', serif",
                direction: "rtl",
                fontSize: "clamp(1.1rem, 4vw, 1.4rem)",
              }}
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </Text>
            <Text size="sm" style={{ lineHeight: 1.9, opacity: 0.96 }}>
              Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan
              untukmu pasangan dari jenismu sendiri, supaya kamu cenderung dan
              merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa
              kasih dan sayang. Sungguh, pada yang demikian itu benar-benar
              terdapat tanda-tanda bagi kaum yang berpikir.
            </Text>
            <Text size="xs" mt="md" fw={600} style={{ letterSpacing: 1 }}>
              ( QS. Ar-Rum : 21 )
            </Text>
          </Box>
        </Box>
      </Container>

      {/* ============ COUPLE ============ */}
      <Container
        size="sm"
        pb={{ base: 36, sm: 60 }}
        px={{ base: 20, sm: "md" }}
      >
        <Stack align="center" gap={4} mb="xl">
          <Text ta="center" size="sm" style={{ lineHeight: 1.7 }}>
            Together with their beloved parents
            <br />
            request the honor of your presence
            <br />
            at the wedding of
          </Text>
        </Stack>

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={{ base: 32, sm: 40 }}>
          {[
            {
              photo: ASSETS.groomPortrait,
              name: groomName,
              nickname: groomNickname,
              parents: groomParents,
              ig: groomInstagram,
            },
            {
              photo: ASSETS.bridePortrait,
              name: brideName,
              nickname: brideNickname,
              parents: brideParents,
              ig: brideInstagram,
            },
          ].map((p) => (
            <Stack key={p.name} align="center" gap={6}>
              <Box
                className="rj-portrait-frame"
                style={{ position: "relative" }}
              >
                {p.photo && (
                  <Box
                    component="img"
                    src={p.photo}
                    alt={p.name}
                    style={{
                      position: "absolute",
                      inset: "13%",
                      width: "74%",
                      height: "74%",
                      objectFit: "cover",
                      borderRadius: "50%",
                    }}
                  />
                )}
                {ASSETS.ovalFrame && (
                  <Box
                    component="img"
                    src={ASSETS.ovalFrame}
                    alt=""
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      pointerEvents: "none",
                    }}
                  />
                )}
              </Box>
              <Text
                mt={4}
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "clamp(1.1rem, 4vw, 1.375rem)",
                  color: COLORS.forest,
                }}
              >
                {p.name}
              </Text>
              <Text
                size="xs"
                ta="center"
                c="dimmed"
                style={{ lineHeight: 1.6 }}
              >
                Putra/Putri dari
                <br />
                {p.parents}
              </Text>
              {p.ig && (
                <Badge
                  variant="light"
                  color="dark"
                  leftSection={<InstagramGlyph size={12} />}
                  style={{ textTransform: "none" }}
                >
                  @{p.ig}
                </Badge>
              )}
            </Stack>
          ))}
        </SimpleGrid>
      </Container>

      {/* ============ SAVE THE DATE ============ */}
      <Container
        size="sm"
        pb={{ base: 36, sm: 60 }}
        px={{ base: 20, sm: "md" }}
        ta="center"
      >
        <Box
          style={{
            display: "inline-block",
            position: "relative",
            padding: "clamp(1.1rem, 5vw, 1.5rem) clamp(1.5rem, 6vw, 2rem)",
            backgroundImage: ASSETS.saveTheDateBadge
              ? `url(${ASSETS.saveTheDateBadge})`
              : undefined,
            backgroundSize: "cover",
          }}
        >
          <Text
            size="xs"
            tt="uppercase"
            style={{ letterSpacing: 2, color: COLORS.gold }}
          >
            Sabtu
          </Text>
          <Title
            order={2}
            style={{
              fontFamily: "'Cormorant SC', serif",
              color: COLORS.forest,
            }}
          >
            22
          </Title>
          <Text
            size="xs"
            tt="uppercase"
            style={{ letterSpacing: 2, color: COLORS.gold }}
          >
            Agustus
          </Text>
        </Box>
        <Text mt="sm" size="sm" tt="uppercase" style={{ letterSpacing: 3 }}>
          Save the Date
        </Text>
        <Button
          mt="md"
          radius="xl"
          size="xs"
          leftSection={<CalendarDays size={14} />}
          style={{ backgroundColor: COLORS.forest }}
        >
          Add to Calendar
        </Button>
      </Container>

      {ASSETS.dividerOrnament && (
        <Box
          component="img"
          src={ASSETS.dividerOrnament}
          alt=""
          style={{
            width: "clamp(80px, 25vw, 120px)",
            margin: "0 auto",
            display: "block",
          }}
        />
      )}

      {/* ============ EVENT DETAILS ============ */}
      <Container
        size="sm"
        py={{ base: 36, sm: 60 }}
        px={{ base: 20, sm: "md" }}
      >
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={{ base: 20, sm: 30 }}>
          {[
            {
              icon: ASSETS.eventIconAkad,
              fallbackIcon: <Heart size={22} color={COLORS.gold} />,
              title: "Akad Nikah",
              time: "08.00 WIB - Selesai",
              venue: "Gedung Serba Guna",
              address: "Jl. Melati No 10, Sukmajaya, Kota Depok, Jawa Barat",
            },
            {
              icon: ASSETS.eventIconResepsi,
              fallbackIcon: <Clock size={22} color={COLORS.gold} />,
              title: "Resepsi",
              time: "11.00 - 15.00 WIB",
              venue: "Gedung Serba Guna",
              address: "Jl. Melati No 10, Sukmajaya, Kota Depok, Jawa Barat",
            },
          ].map((ev) => (
            <Card
              key={ev.title}
              padding="lg"
              radius="lg"
              style={{ backgroundColor: COLORS.ivory }}
            >
              <Stack align="center" gap={6} ta="center">
                {ev.icon ? (
                  <Box
                    component="img"
                    src={ev.icon}
                    alt=""
                    style={{ width: 34, height: 34 }}
                  />
                ) : (
                  ev.fallbackIcon
                )}
                <Title
                  order={3}
                  style={{
                    fontFamily: "'Cormorant SC', serif",
                    color: COLORS.forest,
                  }}
                >
                  {ev.title}
                </Title>
                <Text size="sm">{ev.time}</Text>
                <Text size="sm" fw={600}>
                  {ev.venue}
                </Text>
                <Text size="xs" c="dimmed">
                  {ev.address}
                </Text>
                <Button
                  mt="xs"
                  size="xs"
                  radius="xl"
                  variant="filled"
                  leftSection={<MapPin size={14} />}
                  style={{ backgroundColor: COLORS.forest }}
                >
                  Lihat Lokasi
                </Button>
              </Stack>
            </Card>
          ))}
        </SimpleGrid>
      </Container>

      {/* ============ TIMELINE ============ */}
      <Container
        size="xs"
        py={{ base: 36, sm: 60 }}
        px={{ base: 20, sm: "md" }}
      >
        <Title
          order={2}
          ta="center"
          mb="xl"
          style={{ fontFamily: "'Cormorant SC', serif", color: COLORS.forest }}
        >
          Timeline Acara
        </Title>
        <Timeline
          active={events.length}
          bulletSize={ASSETS.timelineIconRings ? 28 : 14}
          lineWidth={1}
          color={COLORS.gold}
        >
          {events.map((ev, i) => (
            <Timeline.Item
              key={ev.id ?? i}
              bullet={
                i % 3 === 0 && ASSETS.timelineIconRings ? (
                  <Box
                    component="img"
                    src={ASSETS.timelineIconRings}
                    alt=""
                    style={{ width: 20 }}
                  />
                ) : i % 3 === 1 && ASSETS.timelineIconHouse ? (
                  <Box
                    component="img"
                    src={ASSETS.timelineIconHouse}
                    alt=""
                    style={{ width: 20 }}
                  />
                ) : ASSETS.timelineIconHeart ? (
                  <Box
                    component="img"
                    src={ASSETS.timelineIconHeart}
                    alt=""
                    style={{ width: 20 }}
                  />
                ) : undefined
              }
              title={
                <Text fw={600} style={{ color: COLORS.forest }}>
                  {ev.time}
                </Text>
              }
            >
              <Text size="sm">{ev.title}</Text>
            </Timeline.Item>
          ))}
        </Timeline>
      </Container>

      {/* ============ DRESS CODE ============ */}
      <Container
        size="sm"
        py={{ base: 36, sm: 60 }}
        px={{ base: 20, sm: "md" }}
        ta="center"
      >
        <Title
          order={2}
          style={{ fontFamily: "'Cormorant SC', serif", color: COLORS.forest }}
        >
          Atteri
        </Title>
        <Text
          size="xs"
          mt="xs"
          mb="md"
          tt="uppercase"
          style={{ letterSpacing: 2 }}
        >
          We kindly encourage our guests to wear these colors
        </Text>
        <Group justify="center" gap={12}>
          {dressColors.map((c) => (
            <Box
              key={c}
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                backgroundColor: c,
                border: "3px solid #fff",
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              }}
            />
          ))}
        </Group>
      </Container>

      {/* ============ LIVE STREAMING ============ */}
      <Container
        size="sm"
        py={{ base: 24, sm: 40 }}
        px={{ base: 20, sm: "md" }}
        ta="center"
      >
        <Title
          order={3}
          style={{ fontFamily: "'Cormorant SC', serif", color: COLORS.forest }}
        >
          Join Live Streaming
        </Title>
        <Text size="sm" mt="xs" mb="md" c="dimmed">
          For family and friends who can&apos;t attend in person, join our
          ceremony live.
        </Text>
        <Button
          radius="xl"
          leftSection={
            ASSETS.iconLiveStreaming ? (
              <Box
                component="img"
                src={ASSETS.iconLiveStreaming}
                alt=""
                style={{ width: 16 }}
              />
            ) : (
              <PlayCircle size={16} />
            )
          }
          style={{ backgroundColor: COLORS.forest }}
        >
          Live Streaming
        </Button>
      </Container>

      {/* ============ GALLERY ============ */}
      {hasGalleryPhotos && (
        <Container
          size="sm"
          py={{ base: 36, sm: 60 }}
          px={{ base: 20, sm: "md" }}
        >
          <Title
            order={2}
            ta="center"
            mb="lg"
            style={{
              fontFamily: "'Cormorant SC', serif",
              color: COLORS.forest,
            }}
          >
            Our Pre-Wedding Celebration
          </Title>
          <Box style={{ position: "relative" }}>
            {thumbs[activeThumb] && (
              <Box
                component="img"
                src={thumbs[activeThumb]}
                alt=""
                style={{
                  width: "100%",
                  height: "clamp(220px, 55vw, 340px)",
                  objectFit: "cover",
                  borderRadius: 16,
                }}
              />
            )}
            {ASSETS.galleryCornerOrnament && (
              <Box
                component="img"
                src={ASSETS.galleryCornerOrnament}
                alt=""
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  pointerEvents: "none",
                }}
              />
            )}
          </Box>
          {thumbs.length > 1 && (
            <Group justify="center" gap={8} mt="sm" wrap="wrap">
              <ActionIcon
                variant="subtle"
                color="dark"
                onClick={() =>
                  setActiveThumb((i) => (i - 1 + thumbs.length) % thumbs.length)
                }
              >
                <ChevronLeft size={18} />
              </ActionIcon>
              {thumbs.map((t, i) => (
                <Box
                  key={i}
                  component="img"
                  src={t}
                  alt=""
                  onClick={() => setActiveThumb(i)}
                  style={{
                    width: 52,
                    height: 52,
                    objectFit: "cover",
                    borderRadius: 10,
                    cursor: "pointer",
                    opacity: activeThumb === i ? 1 : 0.5,
                    border:
                      activeThumb === i ? `2px solid ${COLORS.gold}` : "none",
                  }}
                />
              ))}
              <ActionIcon
                variant="subtle"
                color="dark"
                onClick={() => setActiveThumb((i) => (i + 1) % thumbs.length)}
              >
                <ChevronRight size={18} />
              </ActionIcon>
            </Group>
          )}
        </Container>
      )}

      {/* ============ LOVE STORY ============ */}
      <Container
        size="sm"
        py={{ base: 36, sm: 60 }}
        px={{ base: 20, sm: "md" }}
      >
        <Title
          order={2}
          ta="center"
          mb="md"
          style={{ fontFamily: "'Cormorant SC', serif", color: COLORS.forest }}
        >
          The Journey of Two Souls in Love
        </Title>
        <Text size="sm" ta="center" style={{ lineHeight: 1.9 }} c="dimmed">
          Nothing in this world happens by chance. We met in the simplest way,
          never expecting that the moment we met would become the beginning of
          everything.
        </Text>
      </Container>

      {/* ============ RSVP ============ */}
      <Container
        size="sm"
        py={{ base: 36, sm: 60 }}
        px={{ base: 20, sm: "md" }}
      >
        <Card
          padding="xl"
          radius="lg"
          style={{ backgroundColor: COLORS.ivory }}
        >
          <Title
            order={2}
            ta="center"
            mb="xs"
            style={{
              fontFamily: "'Cormorant SC', serif",
              color: COLORS.forest,
            }}
          >
            Kindly Confirm Your Presence
          </Title>
          <Text size="sm" ta="center" c="dimmed" mb="lg">
            Please take a moment to confirm your attendance and share your
            blessings with us.
          </Text>

          {rsvpSent ? (
            <Notification
              color="green"
              title="Terima kasih!"
              onClose={() => setRsvpSent(false)}
            >
              Konfirmasi kehadiran kamu sudah kami terima.
            </Notification>
          ) : (
            <form onSubmit={handleRsvpSubmit}>
              <Stack>
                <TextInput
                  label="Nama"
                  required
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.currentTarget.value)}
                />
                <Group gap="xs">
                  <Button
                    variant={rsvpAttending === "yes" ? "filled" : "outline"}
                    size="xs"
                    radius="xl"
                    color="dark"
                    onClick={() => setRsvpAttending("yes")}
                  >
                    Hadir
                  </Button>
                  <Button
                    variant={rsvpAttending === "no" ? "filled" : "outline"}
                    size="xs"
                    radius="xl"
                    color="dark"
                    onClick={() => setRsvpAttending("no")}
                  >
                    Tidak Hadir
                  </Button>
                </Group>
                <Textarea
                  label="Ucapan & Doa"
                  minRows={3}
                  value={rsvpWish}
                  onChange={(e) => setRsvpWish(e.currentTarget.value)}
                />
                <Button
                  type="submit"
                  radius="xl"
                  leftSection={<Send size={14} />}
                  style={{ backgroundColor: COLORS.forest }}
                >
                  Kirim RSVP
                </Button>
              </Stack>
            </form>
          )}
        </Card>
      </Container>

      {/* ============ FOOTER ============ */}
      <Box
        style={{
          backgroundColor: COLORS.forestDeep,
          color: COLORS.paper,
          textAlign: "center",
          padding: "clamp(2rem, 8vw, 3rem) 1.25rem",
        }}
      >
        {ASSETS.gunungan && (
          <Box
            component="img"
            src={ASSETS.gunungan}
            alt=""
            style={{ width: 70, margin: "0 auto 12px" }}
          />
        )}
        {ASSETS.jasmineGarland && (
          <Box
            component="img"
            src={ASSETS.jasmineGarland}
            alt=""
            style={{ width: 100, margin: "0 auto 12px" }}
          />
        )}
        <Divider
          color={COLORS.gold}
          opacity={0.3}
          my="md"
          maw={200}
          mx="auto"
        />
        <Text size="sm">
          {groomNickname} &amp; {brideNickname}
        </Text>
        <Text size="xs" mt={4} opacity={0.6}>
          Atas kehadiran dan doa restu, kami ucapkan terima kasih.
        </Text>
      </Box>

      <style jsx global>{`
        .rj-hero {
          min-height: 100dvh; /* dynamic viewport height, akurat di mobile browser */
          padding: clamp(3rem, 8vh, 6rem) 1.5rem clamp(2rem, 5vh, 3rem);
        }
        .rj-hero-title {
          font-size: clamp(1.7rem, 7vw, 2.6rem);
        }
        .rj-portrait-frame {
          width: clamp(150px, 40vw, 190px);
          height: clamp(182px, 48vw, 230px);
        }
        @keyframes rjRayFlicker {
          0%,
          100% {
            opacity: var(--op-min);
          }
          50% {
            opacity: var(--op-max);
          }
        }

        @keyframes rjDustDrift {
          0% {
            transform: translateY(0) scale(1);
            opacity: 0.2;
          }
          50% {
            transform: translateY(-14px) scale(1.3);
            opacity: 0.9;
          }
          100% {
            transform: translateY(-28px) scale(0.8);
            opacity: 0;
          }
        }

        @keyframes rjCorePulse {
          0%,
          100% {
            opacity: 0.8;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.18);
          }
        }

        /* Kabut variant A: bergeser ke kanan sambil menipis (menyingkap),
           lalu balik ke kiri sambil menebal lagi (menutup). */
        @keyframes rjFogDriftA {
          0% {
            transform: translateX(calc(var(--fog-drift) * -1)) scale(1);
            opacity: var(--fog-op-max);
          }
          50% {
            transform: translateX(var(--fog-drift)) scale(1.12);
            opacity: var(--fog-op-min);
          }
          100% {
            transform: translateX(calc(var(--fog-drift) * -1)) scale(1);
            opacity: var(--fog-op-max);
          }
        }

        /* Kabut variant B: pola berlawanan arah & fase, supaya blob-blob
           tidak menebal/menipis serempak (kesan kabut lebih organik). */
        @keyframes rjFogDriftB {
          0% {
            transform: translateX(var(--fog-drift)) scale(1.08);
            opacity: var(--fog-op-min);
          }
          50% {
            transform: translateX(calc(var(--fog-drift) * -1)) scale(1);
            opacity: var(--fog-op-max);
          }
          100% {
            transform: translateX(var(--fog-drift)) scale(1.08);
            opacity: var(--fog-op-min);
          }
        }
      `}</style>
    </Box>
  );
}

export default WBasic03;
