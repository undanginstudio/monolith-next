"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { JetBrains_Mono } from "next/font/google";
import {
  Heart,
  ArrowRight,
  CalendarPlus,
  Download,
  Music,
  Link2,
  Copy,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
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

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
});

// Field opsional yang belum tentu ada di schema utama. Aman dipakai walau
// undefined — semua dicek dulu sebelum dirender. Tinggal tambahkan kolomnya
// di database kalau mau diisi.
type ExtendedEvent = InvitationEvent & {
  dressCode?: string | null;
  setting?: string | null; // "Indoor" | "Outdoor"
  parking?: string | null;
  mapUrl?: string | null;
};

type ExtendedInvitation = Invitation & {
  story?: string | null;
  afterPartyNote?: string | null;
  songTitle?: string | null;
  songArtist?: string | null;
  songEmbedUrl?: string | null; // Spotify/Apple embed URL
  websiteUrl?: string | null;
  giftRegistryUrl?: string | null;
  photos?: string[] | null;
  rsvpDeadline?: string | Date | null;
};

// ---------- palette diambil 1:1 dari referensi "Terminal Code" ----------
const COLORS = {
  bg: "#050806",
  term: "#0d1512",
  panel: "#111c17",
  bar: "#16231d",
  border: "#21342b",
  text: "#d6ffe6",
  dim: "#6f8a7c",
  comment: "#5a7567",
  green: "#4ee59a",
  cyan: "#56b6ff",
  mag: "#ff79c6",
  yellow: "#e5c07b",
  orange: "#e69a5a",
};

function pad(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function toISODateString(d: string | Date | null | undefined): string | null {
  if (!d) return null;
  if (d instanceof Date) {
    return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
  }
  const s = String(d).trim();
  const match = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const parsed = new Date(s);
  return isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
}

function toHHMM(t: string | null | undefined): string {
  if (!t) return "00:00";
  const match = String(t).match(/^(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : "00:00";
}

function parseEventDateTime(
  evt: ExtendedEvent | null | undefined,
): Date | null {
  const isoDate = toISODateString(evt?.date);
  if (!isoDate) return null;
  const time = toHHMM(evt?.startTime);
  const dt = new Date(`${isoDate}T${time}:00`);
  return isNaN(dt.getTime()) ? null : dt;
}

function addMinutesToTime(
  startTime: string | null | undefined,
  minutes: number,
): string {
  const time = toHHMM(startTime);
  const [h, m] = time.split(":");
  const total = parseInt(h, 10) * 60 + parseInt(m, 10) + minutes;
  const hh = Math.floor((((total % 1440) + 1440) % 1440) / 60);
  const mm = ((total % 60) + 60) % 60;
  return `${pad(hh)}:${pad(mm)}`;
}

function formatLongDate(d: string | null | Date | undefined) {
  const iso = toISODateString(d);
  if (!iso) return "—";
  try {
    const dateObj = new Date(iso + "T00:00:00");
    return dateObj.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return String(d);
  }
}

// Subscribes to a 1s clock tick. Using useSyncExternalStore instead of
// useEffect+setState avoids the "set-state-in-effect" cascading-render
// pitfall — React handles resyncing the value itself, both on the initial
// client paint (via getServerSnapshot returning null so SSR/hydration match)
// and on every subsequent tick (via the subscribe callback).
function subscribeToClockTick(callback: () => void) {
  const id = setInterval(callback, 1000);
  return () => clearInterval(id);
}

function useCountdown(target: Date | null) {
  const getSnapshot = () =>
    target ? Math.max(0, target.getTime() - Date.now()) : null;
  const getServerSnapshot = () => null;
  const remaining = useSyncExternalStore(
    subscribeToClockTick,
    getSnapshot,
    getServerSnapshot,
  );

  if (remaining === null) {
    return {
      ready: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      done: false,
    };
  }

  const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
  const hours = Math.floor((remaining / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((remaining / (1000 * 60)) % 60);
  const seconds = Math.floor((remaining / 1000) % 60);

  return { ready: true, days, hours, minutes, seconds, done: remaining <= 0 };
}

function downloadICS(evt: ExtendedEvent, title: string) {
  const start = parseEventDateTime(evt);
  if (!start) return;
  const isoDate = toISODateString(evt.date);
  const end = evt.endTime
    ? new Date(`${isoDate}T${toHHMM(evt.endTime)}:00`)
    : new Date(start.getTime() + 2 * 60 * 60 * 1000);

  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "BEGIN:VEVENT",
    `SUMMARY:${title}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(isNaN(end.getTime()) ? new Date(start.getTime() + 2 * 60 * 60 * 1000) : end)}`,
    `LOCATION:${evt.placeName || ""}${evt.address ? ", " + evt.address : ""}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${title.replace(/\s+/g, "-").toLowerCase()}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------- scroll-reveal wrapper, mirrors .reveal / .in-view in the reference ---------- */
function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.unobserve(el);
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "none" : "translateY(10px)",
        transition: "opacity .5s, transform .5s",
      }}
    >
      {children}
    </div>
  );
}

/* ---------- lightweight canvas confetti burst, mirrors launchConfetti() ---------- */
function useConfetti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const launch = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.style.display = "block";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette = [COLORS.green, COLORS.cyan, COLORS.mag, COLORS.yellow];
    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -200,
      r: Math.random() * 4 + 2,
      col: palette[Math.floor(Math.random() * palette.length)],
      vx: (Math.random() - 0.5) * 2,
      vy: Math.random() * 3 + 1,
      a: 0,
      va: (Math.random() - 0.5) * 0.15,
    }));

    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.va;
        if (p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    setTimeout(() => {
      cancelAnimationFrame(raf);
      canvas.style.display = "none";
    }, 4000);
  };

  const Canvas = (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9998,
        pointerEvents: "none",
        display: "none",
      }}
    />
  );

  return { Canvas, launch };
}

export function WBasic00({
  invitation,
  invitation_details,
  invitation_events,
}: TemplateProps) {
  const inv = invitation as ExtendedInvitation;
  const groomName = invitation_details?.groomName || "Mempelai Pria";
  const brideName = invitation_details?.brideName || "Mempelai Wanita";
  const mainEvent = (invitation_events?.[0] || null) as ExtendedEvent | null;
  const target = parseEventDateTime(mainEvent);
  const countdown = useCountdown(target);
  const { Canvas: ConfettiCanvas, launch: launchConfetti } = useConfetti();

  const runOrder = useMemo(() => {
    if (!mainEvent) return [];
    return [
      {
        time: toHHMM(mainEvent.startTime),
        fn: "ceremony.start()",
        note: "vows exchanged",
      },
      {
        time: addMinutesToTime(mainEvent.startTime, 60),
        fn: "cocktails.pour()",
        note: "drinks & canapés",
      },
      {
        time: addMinutesToTime(mainEvent.startTime, 90),
        fn: "dinner.serve()",
        note: "seated feast + toasts",
      },
      {
        time: addMinutesToTime(mainEvent.startTime, 150),
        fn: "dancing.loop()",
        note: "while(true)",
      },
    ];
  }, [mainEvent]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    attending: "yes" as "yes" | "no",
    party: "1",
    meal: "Tanpa preferensi",
    message: "",
  });
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const rsvpRef = useRef<HTMLDivElement | null>(null);
  const [stickyVisible, setStickyVisible] = useState(false);

  // lightbox state
  const photos = inv.photos && inv.photos.length > 0 ? inv.photos : null;
  const [lbOpen, setLbOpen] = useState(false);
  const [lbIndex, setLbIndex] = useState(0);
  const [galleryExpanded, setGalleryExpanded] = useState(false);

  useEffect(() => {
    const el = rsvpRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setStickyVisible(!entry.isIntersecting),
      {
        threshold: 0,
      },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!lbOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLbOpen(false);
      if (e.key === "ArrowRight" && photos)
        setLbIndex((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft" && photos)
        setLbIndex((i) => (i - 1 + photos.length) % photos.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lbOpen, photos]);

  const update = (key: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;
    // TODO: sambungkan ke POST /api/rsvp dengan payload `form` + invitation.id
    setSent(true);
    setForm({
      name: "",
      email: "",
      attending: "yes",
      party: "1",
      meal: "Tanpa preferensi",
      message: "",
    });
    launchConfetti();
  };

  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = `Kamu diundang ke pernikahan ${groomName} & ${brideName}! ${pageUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* noop */
    }
  };

  const slug = `${groomName.split(" ")[0]}-and-${brideName.split(" ")[0]}`
    .toLowerCase()
    .replace(/\s+/g, "-");
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(
    pageUrl || slug,
  )}`;

  return (
    <div
      className={`${jetbrainsMono.className} min-h-screen flex justify-center items-start px-3 pt-5 pb-24`}
      style={{
        backgroundColor: COLORS.bg,
        color: COLORS.text,
        backgroundImage:
          "linear-gradient(rgba(78,229,154,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(78,229,154,.025) 1px,transparent 1px)",
        backgroundSize: "26px 26px",
      }}
    >
      <style jsx global>{`
        @keyframes tc-blink {
          50% {
            opacity: 0;
          }
        }
        .tc-cursor {
          display: inline-block;
          width: 8px;
          height: 1.05em;
          background: ${COLORS.green};
          vertical-align: -2px;
          margin-left: 3px;
          animation: tc-blink 1.1s steps(1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .tc-cursor {
            animation: none;
          }
        }
        .tc-gallery-img {
          transition:
            transform 0.4s,
            filter 0.3s;
          filter: saturate(0.92);
        }
        .tc-gallery-item:hover .tc-gallery-img {
          transform: scale(1.06);
          filter: saturate(1.1);
        }
      `}</style>

      {ConfettiCanvas}

      {/* LIGHTBOX */}
      {lbOpen && photos && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setLbOpen(false)}
          className="fixed inset-0 z-[9000] flex items-center justify-center cursor-zoom-out"
          style={{ backgroundColor: "rgba(2,5,4,.95)" }}
        >
          <img
            src={photos[lbIndex]}
            alt=""
            className="max-w-[92vw] max-h-[88vh] object-contain"
            style={{ border: `1px solid ${COLORS.border}` }}
          />
          <button
            onClick={() => setLbOpen(false)}
            aria-label="Close"
            className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center"
            style={{
              backgroundColor: COLORS.panel,
              border: `1px solid ${COLORS.border}`,
              color: COLORS.green,
            }}
          >
            <X size={16} />
          </button>
          <button
            onClick={() =>
              setLbIndex((i) => (i - 1 + photos.length) % photos.length)
            }
            aria-label="Previous"
            className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center"
            style={{
              backgroundColor: COLORS.panel,
              border: `1px solid ${COLORS.border}`,
              color: COLORS.green,
            }}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => setLbIndex((i) => (i + 1) % photos.length)}
            aria-label="Next"
            className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center"
            style={{
              backgroundColor: COLORS.panel,
              border: `1px solid ${COLORS.border}`,
              color: COLORS.green,
            }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* WINDOW CARD */}
      <div
        className="w-full max-w-[540px] rounded-[10px] overflow-hidden"
        style={{
          backgroundColor: COLORS.term,
          border: `1px solid ${COLORS.border}`,
          boxShadow:
            "0 0 0 1px rgba(78,229,154,.06), 0 24px 70px rgba(0,0,0,.7)",
        }}
      >
        {/* TITLE BAR */}
        <div
          className="flex items-center gap-3 px-4 py-2.5 border-b"
          style={{ backgroundColor: COLORS.bar, borderColor: COLORS.border }}
        >
          <span className="flex gap-[.45rem] shrink-0">
            <span
              className="w-[11px] h-[11px] rounded-full"
              style={{ backgroundColor: "#ff5f56" }}
            />
            <span
              className="w-[11px] h-[11px] rounded-full"
              style={{ backgroundColor: "#ffbd2e" }}
            />
            <span
              className="w-[11px] h-[11px] rounded-full"
              style={{ backgroundColor: "#27c93f" }}
            />
          </span>
          <span
            className="flex-1 text-center text-[11px] truncate"
            style={{ color: COLORS.dim }}
          >
            <b style={{ color: COLORS.text, fontWeight: 500 }}>{slug}.invite</b>{" "}
            — bash — 80×24
          </span>
          <span className="text-xs shrink-0" style={{ color: COLORS.dim }}>
            ⌘
          </span>
        </div>

        <div className="px-[1.1rem] pt-[1.1rem] pb-[1.3rem]">
          {/* DOC COMMENT */}
          <div
            className="mb-[1.1rem] pl-[.9rem] text-[12.5px]"
            style={{ borderLeft: `2px solid ${COLORS.border}` }}
          >
            <span className="block italic" style={{ color: COLORS.comment }}>
              {"/**"}
            </span>
            <span className="block italic" style={{ color: COLORS.comment }}>
              {" "}
              * 💍 WEDDING INVITATION
            </span>
            <span className="block">
              <span className="italic" style={{ color: COLORS.comment }}>
                {" "}
                * <span style={{ color: COLORS.mag }}>@couple</span>{" "}
              </span>
              <span style={{ color: COLORS.green }}>
                {groomName.split(" ")[0]} & {brideName.split(" ")[0]}
              </span>
            </span>
            <span className="block">
              <span className="italic" style={{ color: COLORS.comment }}>
                {" "}
                * <span style={{ color: COLORS.mag }}>@status</span>{" "}
              </span>
              <span style={{ color: COLORS.green }}>
                &quot;engaged → married&quot;
              </span>
            </span>
            <span className="block italic" style={{ color: COLORS.comment }}>
              Together with their families
            </span>
            <span className="block italic" style={{ color: COLORS.comment }}>
              {" "}
              */
            </span>
          </div>

          {/* PROMPT + NAMES */}
          <p
            className="mt-[.4rem] mb-[.6rem] text-[12.5px]"
            style={{ color: COLORS.dim }}
          >
            <span style={{ color: COLORS.green }}>guest</span>@
            <span style={{ color: COLORS.cyan }}>areone</span>
            :~/wedding$ cat invitation
          </p>

          <h1
            className="font-bold leading-[1.05] tracking-tight"
            style={{
              color: COLORS.text,
              fontSize: "clamp(1.9rem, 8.5vw, 3rem)",
            }}
          >
            <span style={{ color: COLORS.green }}>{"> "}</span>
            {invitation.title || `${groomName} & ${brideName}`}
          </h1>
          <p
            className="mt-[.3rem] text-[12.5px] italic"
            style={{ color: COLORS.dim }}
          >
            <span style={{ color: COLORS.comment }}>{"// "}</span>
            two people, one commit, zero merge conflicts
            <span className="tc-cursor" aria-hidden="true" />
          </p>

          {/* HERO */}
          <Reveal className="mt-6">
            <p
              className="text-[11.5px] mb-[.4rem]"
              style={{ color: COLORS.dim }}
            >
              <span style={{ color: COLORS.green }}>$</span> open ./hero.jpg
            </p>
            <div
              className="rounded-md overflow-hidden bg-cover bg-center"
              style={{
                border: `1px solid ${COLORS.border}`,
                aspectRatio: "16/9",
                backgroundImage: invitation_details?.coverImage
                  ? `url(${invitation_details.coverImage})`
                  : undefined,
                backgroundColor: COLORS.panel,
              }}
            >
              {!invitation_details?.coverImage && (
                <div className="w-full h-full flex items-center justify-center">
                  <Heart size={32} color={COLORS.green} />
                </div>
              )}
            </div>
            <p
              className="mt-[.35rem] text-[11.5px] italic"
              style={{ color: COLORS.comment }}
            >
              // the two of us, rendered at last
            </p>
          </Reveal>

          {/* COUNTDOWN */}
          {target && (
            <div
              className="rounded-md px-[.9rem] py-[.7rem] mt-[1.1rem] text-[12.5px]"
              style={{
                backgroundColor: COLORS.panel,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <span style={{ color: COLORS.dim }}>
                <span style={{ color: COLORS.cyan }}>function</span>{" "}
                <span style={{ color: COLORS.yellow }}>countdown</span>() {""}
                <span style={{ color: COLORS.dim }}>
                  {'// time until "I do"'}
                </span>
              </span>
              <p
                className="mt-1 font-bold tracking-wide"
                style={{ color: COLORS.green, fontSize: "15px" }}
              >
                {!countdown.ready
                  ? "—"
                  : countdown.done
                    ? "00d 00h 00m 00s — it's today!"
                    : `${countdown.days}d ${pad(countdown.hours)}h ${pad(countdown.minutes)}m ${pad(
                        countdown.seconds,
                      )}s`}{" "}
                <span className="font-normal" style={{ color: COLORS.comment }}>
                  remaining
                </span>
              </p>
            </div>
          )}

          {/* CEREMONY */}
          {mainEvent && (
            <Reveal className="mt-6">
              <SectionLabel text="THE CEREMONY" />
              <div
                className="grid gap-x-[.7rem] gap-y-[.3rem] text-[12.5px]"
                style={{ gridTemplateColumns: "auto 1fr" }}
              >
                <Field label="When">
                  {formatLongDate(mainEvent.date)} ·{" "}
                  {toHHMM(mainEvent.startTime)}
                  {mainEvent.endTime
                    ? ` – ${toHHMM(mainEvent.endTime)}`
                    : ""}{" "}
                  {mainEvent.timezone || "WIB"}
                </Field>
                <Field label="Where">
                  {mainEvent.placeName}
                  {mainEvent.address ? `, ${mainEvent.address}` : ""}
                </Field>
                {mainEvent.dressCode && (
                  <Field label="Dress Code">{mainEvent.dressCode}</Field>
                )}
              </div>

              {(mainEvent.mapUrl || mainEvent.address) && (
                <a
                  href={
                    mainEvent.mapUrl ||
                    `https://maps.google.com/?q=${encodeURIComponent(mainEvent.address || mainEvent.placeName || "")}`
                  }
                  target="_blank"
                  rel="ugc nofollow noopener noreferrer"
                  className="inline-block mt-2 text-[12.5px] hover:underline"
                  style={{ color: COLORS.cyan }}
                >
                  <span style={{ color: COLORS.dim }}>→ </span>View on Map
                </a>
              )}

              {(mainEvent.setting || mainEvent.parking) && (
                <div className="flex flex-wrap gap-[.45rem] justify-center mt-3">
                  {mainEvent.setting && (
                    <Pill label="Setting" value={mainEvent.setting} />
                  )}
                  {mainEvent.parking && (
                    <Pill label="Parking" value={mainEvent.parking} />
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-[1.1rem] mt-[.7rem] text-xs">
                <button
                  onClick={() =>
                    downloadICS(mainEvent, invitation.title || "wedding")
                  }
                  className="inline-flex items-center gap-1.5 hover:underline"
                  style={{ color: COLORS.cyan }}
                >
                  <span style={{ color: COLORS.dim }}>$</span>
                  <CalendarPlus size={13} /> add to calendar
                </button>
                <button
                  onClick={() =>
                    downloadICS(mainEvent, invitation.title || "wedding")
                  }
                  className="inline-flex items-center gap-1.5 hover:underline"
                  style={{ color: COLORS.cyan }}
                >
                  <span style={{ color: COLORS.dim }}>$</span>
                  <Download size={13} /> save .ics
                </button>
              </div>
            </Reveal>
          )}

          {/* RUN ORDER */}
          {runOrder.length > 0 && (
            <Reveal className="mt-6">
              <SectionLabel text="RUN ORDER" />
              <div className="text-xs flex flex-col">
                {runOrder.map((r, i) => (
                  <div key={i} className="py-[.18rem]">
                    <span style={{ color: COLORS.yellow }}>[{r.time}]</span>{" "}
                    <span style={{ color: COLORS.text }}>{r.fn}</span>{" "}
                    <span style={{ color: COLORS.comment }}>— {r.note}</span>
                  </div>
                ))}
              </div>
              <p
                className="text-xs mt-[.6rem] italic"
                style={{ color: COLORS.comment }}
              >
                #{" "}
                {inv.afterPartyNote ||
                  "Dinner, dancing, and late-night desserts to follow."}
              </p>
            </Reveal>
          )}

          {/* OUR STORY */}
          <Reveal className="mt-6">
            <SectionLabel text="OUR STORY" />
            <p
              className="italic leading-relaxed"
              style={{ color: COLORS.comment, fontSize: "1.02rem" }}
            >
              {inv.story ? (
                <>
                  {"/* "}
                  {inv.story}
                  {" */"}
                </>
              ) : (
                <>
                  /*
                  <br />
                  &nbsp; met by accident, ran in parallel,
                  <br />
                  &nbsp; merged into one branch — zero conflicts.
                  <br />
                  &nbsp; status: committed, forever.
                  <br />
                  */
                </>
              )}
            </p>
          </Reveal>

          {/* PHOTOS — always shown, like the reference; falls back to
              placeholder tiles when the invitation has no photos yet */}
          <Reveal className="mt-6">
            <SectionLabel text="PHOTOS" />
            <p className="text-xs mb-2" style={{ color: COLORS.dim }}>
              <span style={{ color: COLORS.green }}>$</span> ls ./photos/
            </p>
            {photos ? (
              <>
                <div className="grid grid-cols-3 gap-[.45rem]">
                  {(galleryExpanded ? photos : photos.slice(0, 6)).map(
                    (src, i) => (
                      <div
                        key={i}
                        className="tc-gallery-item aspect-square overflow-hidden rounded-[5px] cursor-zoom-in"
                        style={{ border: `1px solid ${COLORS.border}` }}
                        onClick={() => {
                          setLbIndex(i);
                          setLbOpen(true);
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${groomName} & ${brideName} photo ${i + 1}`}
                          loading="lazy"
                          className="tc-gallery-img w-full h-full object-cover block"
                        />
                      </div>
                    ),
                  )}
                </div>
                {photos.length > 6 && (
                  <button
                    onClick={() => setGalleryExpanded((v) => !v)}
                    className="mt-3 text-xs hover:underline"
                    style={{ color: COLORS.cyan }}
                  >
                    {galleryExpanded ? "View Less" : "View All"}
                  </button>
                )}
              </>
            ) : (
              <div className="grid grid-cols-3 gap-[.45rem]">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-[5px] flex items-center justify-center"
                    style={{
                      border: `1px solid ${COLORS.border}`,
                      backgroundColor: COLORS.panel,
                    }}
                  >
                    <Heart size={20} color={COLORS.comment} />
                  </div>
                ))}
              </div>
            )}
          </Reveal>

          {/* COUPLE */}
          {invitation_details && (
            <Reveal className="mt-6">
              <SectionLabel text="THE COUPLE" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1">
                <PersonCard
                  name={groomName}
                  parents={
                    invitation_details.groomFather ||
                    invitation_details.groomMother
                      ? `Putra dari Bpk. ${invitation_details.groomFather || "-"} & Ibu ${
                          invitation_details.groomMother || "-"
                        }`
                      : undefined
                  }
                />
                <PersonCard
                  name={brideName}
                  parents={
                    invitation_details.brideFather ||
                    invitation_details.brideMother
                      ? `Putri dari Bpk. ${invitation_details.brideFather || "-"} & Ibu ${
                          invitation_details.brideMother || "-"
                        }`
                      : undefined
                  }
                />
              </div>
            </Reveal>
          )}

          {/* SOUNDTRACK — always shown, like the reference; falls back to a
              generic "our song" note when no track has been set yet */}
          <Reveal className="mt-6">
            <SectionLabel text="SOUNDTRACK" />
            {inv.songEmbedUrl && (
              <div className="w-full flex justify-center mb-2">
                <iframe
                  src={inv.songEmbedUrl}
                  width="100%"
                  height="152"
                  loading="lazy"
                  style={{
                    border: 0,
                    borderRadius: 12,
                    maxWidth: "100%",
                    display: "block",
                  }}
                  allow="autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture"
                  title="Our song"
                />
              </div>
            )}
            <p className="text-xs italic" style={{ color: COLORS.comment }}>
              <span className="not-italic" style={{ color: COLORS.green }}>
                ♪{" "}
              </span>
              now playing{" "}
              {inv.songTitle ? (
                <span style={{ color: COLORS.green }}>{inv.songTitle}</span>
              ) : (
                "our song"
              )}
              {inv.songArtist ? ` — ${inv.songArtist}` : ""}, on repeat.
            </p>
          </Reveal>

          {/* LINKS */}
          {(inv.websiteUrl || inv.giftRegistryUrl) && (
            <Reveal className="mt-6">
              <SectionLabel text="LINKS" />
              <div className="flex flex-wrap gap-[.6rem]">
                {inv.websiteUrl && (
                  <a
                    href={inv.websiteUrl}
                    target="_blank"
                    rel="ugc nofollow noopener noreferrer"
                    className="text-xs rounded-[5px] px-[.8rem] py-[.45rem] hover:opacity-80"
                    style={{
                      color: COLORS.green,
                      border: `1px solid ${COLORS.border}`,
                      backgroundColor: COLORS.panel,
                    }}
                  >
                    <span style={{ color: COLORS.dim }}>./</span>Our Website
                  </a>
                )}
                {inv.giftRegistryUrl && (
                  <a
                    href={inv.giftRegistryUrl}
                    target="_blank"
                    rel="ugc nofollow noopener noreferrer"
                    className="text-xs rounded-[5px] px-[.8rem] py-[.45rem] hover:opacity-80"
                    style={{
                      color: COLORS.green,
                      border: `1px solid ${COLORS.border}`,
                      backgroundColor: COLORS.panel,
                    }}
                  >
                    <span style={{ color: COLORS.dim }}>./</span>Gift Registry
                  </a>
                )}
              </div>
            </Reveal>
          )}

          {/* SHARE + QR */}
          <Reveal className="mt-6">
            <SectionLabel text="SHARE" />
            <div className="flex gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 rounded-[5px] px-[.8rem] py-[.45rem] text-xs"
                style={{
                  color: COLORS.text,
                  border: `1px solid ${COLORS.border}`,
                  backgroundColor: COLORS.panel,
                }}
              >
                <Link2 size={13} color={COLORS.green} /> WhatsApp
              </a>
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-[5px] px-[.8rem] py-[.45rem] text-xs"
                style={{
                  color: COLORS.text,
                  border: `1px solid ${COLORS.border}`,
                  backgroundColor: COLORS.panel,
                }}
              >
                {copied ? (
                  <Check size={13} color={COLORS.green} />
                ) : (
                  <Copy size={13} color={COLORS.green} />
                )}
                {copied ? "link copied" : "copy link"}
              </button>
            </div>
            <div className="flex items-center gap-[.9rem] mt-[.9rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrSrc}
                alt="Scan to open this invitation"
                loading="lazy"
                className="w-20 h-20 rounded-[5px] bg-white p-1"
                style={{ border: `1px solid ${COLORS.border}` }}
              />
              <p
                className="text-[11.5px] italic"
                style={{ color: COLORS.comment }}
              >
                {"// scan to open on any device"}
              </p>
            </div>
          </Reveal>

          {/* RSVP */}
          <Reveal className="mt-6">
            <div
              ref={rsvpRef}
              id="rsvp"
              className="rounded-[7px] p-4"
              style={{
                backgroundColor: COLORS.panel,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <p
                className="font-bold text-[13px]"
                style={{ color: COLORS.green }}
              >
                <span className="font-normal" style={{ color: COLORS.dim }}>
                  $ ./
                </span>
                rsvp --reply
              </p>
              <p
                className="text-[11.5px] italic mb-[.9rem]"
                style={{ color: COLORS.comment }}
              >
                {"//"}{" "}
                {inv.rsvpDeadline
                  ? `please respond by ${toISODateString(inv.rsvpDeadline)}`
                  : "silakan konfirmasi kehadiran Anda"}
              </p>

              {sent ? (
                <div className="text-center py-3">
                  <p
                    className="font-bold text-[13px]"
                    style={{ color: COLORS.green }}
                  >
                    ✓ 200 OK — rsvp received
                  </p>
                  <p
                    className="text-xs italic mt-1"
                    style={{ color: COLORS.comment }}
                  >
                    {"// thank you, can't wait to celebrate with you"}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-[.7rem]"
                >
                  <FormField label="name">
                    <TerminalInput
                      placeholder="Nama Anda"
                      value={form.name}
                      onChange={(v) => update("name", v)}
                      required
                    />
                  </FormField>

                  <FormField label="email">
                    <TerminalInput
                      placeholder="you@email.com"
                      value={form.email}
                      onChange={(v) => update("email", v)}
                      type="email"
                    />
                  </FormField>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-[.6rem]">
                    <FormField label="attending">
                      <div className="flex flex-col sm:flex-row gap-[.45rem]">
                        {(["yes", "no"] as const).map((val) => (
                          <button
                            type="button"
                            key={val}
                            onClick={() => update("attending", val)}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded-[5px] px-2 py-[.45rem] text-[12px] text-center leading-tight"
                            style={{
                              border: `1px solid ${form.attending === val ? COLORS.green : COLORS.border}`,
                              color:
                                form.attending === val
                                  ? COLORS.green
                                  : COLORS.text,
                              backgroundColor:
                                form.attending === val
                                  ? "rgba(78,229,154,.12)"
                                  : "transparent",
                            }}
                          >
                            {val === "yes"
                              ? "Joyfully attending"
                              : "Unable to attend"}
                          </button>
                        ))}
                      </div>
                    </FormField>

                    <FormField label="party">
                      <TerminalSelect
                        value={form.party}
                        onChange={(v) => update("party", v)}
                        options={["1", "2", "3", "4", "5", "6"]}
                      />
                    </FormField>
                  </div>

                  <FormField label="meal preference">
                    <TerminalSelect
                      value={form.meal}
                      onChange={(v) => update("meal", v)}
                      options={[
                        "Tanpa preferensi",
                        "Vegetarian",
                        "Vegan",
                        "Halal",
                        "Tidak ada",
                      ]}
                    />
                  </FormField>

                  <FormField label="message">
                    <textarea
                      rows={3}
                      placeholder="ucapan, doa restu, alergi makanan..."
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      className="w-full rounded-[5px] px-3 py-2 text-[13px] outline-none min-h-[62px] resize-y"
                      style={{
                        backgroundColor: COLORS.term,
                        border: `1px solid ${COLORS.border}`,
                        color: COLORS.green,
                      }}
                    />
                  </FormField>

                  <button
                    type="submit"
                    className="mt-1 rounded-[5px] py-[.75rem] text-[12.5px] font-bold"
                    style={{ backgroundColor: COLORS.green, color: "#04140c" }}
                  >
                    {"> "}RSVP Now
                  </button>
                </form>
              )}
            </div>
          </Reveal>

          {/* CLOSING */}
          <div
            className="mt-8 pt-[1.1rem] text-[12.5px]"
            style={{ borderTop: `1px solid ${COLORS.border}` }}
          >
            <span className="block italic" style={{ color: COLORS.comment }}>
              {"// with all our love,"}
            </span>
            <span
              className="block font-bold mt-1"
              style={{ color: COLORS.green, fontSize: "1.3rem" }}
            >
              <span
                className="font-normal"
                style={{ color: COLORS.mag, fontSize: "1rem" }}
              >
                return{" "}
              </span>
              {groomName.split(" ")[0]} & {brideName.split(" ")[0]}
            </span>
          </div>

          <div
            className="mt-[1.2rem] pt-[.7rem] text-[11px]"
            style={{
              borderTop: `1px solid ${COLORS.border}`,
              color: COLORS.comment,
            }}
          >
            <span style={{ color: COLORS.dim }}>{"// "}</span>
            With love, {groomName.split(" ")[0]} & {brideName.split(" ")[0]}
          </div>
        </div>
      </div>

      {/* STICKY BOTTOM CTA */}
      <a
        href="#rsvp"
        className="fixed bottom-0 left-0 right-0 z-20 flex justify-center py-[.5rem] transition-opacity"
        style={{
          backgroundColor: COLORS.bar,
          borderTop: `1px solid ${COLORS.border}`,
          opacity: stickyVisible ? 1 : 0,
          pointerEvents: stickyVisible ? "auto" : "none",
        }}
      >
        <span
          className="px-8 py-2 rounded-[5px] text-xs font-bold flex items-center gap-2"
          style={{ backgroundColor: COLORS.green, color: "#04140c" }}
        >
          $ rsvp <ArrowRight size={14} />
        </span>
      </a>
    </div>
  );
}

/* ---------- small presentational helpers ---------- */

function SectionLabel({ text }: { text: string }) {
  return (
    <p
      className="italic text-[12.5px] mb-[.7rem] pb-[.4rem]"
      style={{
        color: COLORS.comment,
        borderBottom: `1px solid ${COLORS.border}`,
      }}
    >
      {"// ===== "}
      <span className="not-italic font-bold" style={{ color: COLORS.green }}>
        {text}
      </span>
      {" ====="}
    </p>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <span style={{ color: COLORS.mag }}>{label}:</span>
      <span style={{ color: COLORS.green }}>{children}</span>
    </>
  );
}

function Pill({ label, value }: { label: string; value: string }) {
  return (
    <span
      className="text-[.72rem] leading-none inline-flex items-center gap-[.35rem] rounded-full px-[.7rem] py-[.32rem]"
      style={{
        border: `1px solid ${COLORS.border}`,
        color: COLORS.text,
        opacity: 0.9,
      }}
    >
      <b className="font-semibold tracking-wide">{label}</b> {value}
    </span>
  );
}

function PersonCard({ name, parents }: { name: string; parents?: string }) {
  return (
    <div
      className="rounded-md p-4"
      style={{
        border: `1px solid ${COLORS.border}`,
        backgroundColor: COLORS.panel,
      }}
    >
      <p className="font-bold" style={{ color: COLORS.green }}>
        {name}
      </p>
      {parents && (
        <p className="text-xs mt-1 italic" style={{ color: COLORS.comment }}>
          {parents}
        </p>
      )}
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[11.5px] mb-[.3rem]" style={{ color: COLORS.mag }}>
        <span style={{ color: COLORS.dim }}>--</span>
        {label}
      </p>
      {children}
    </div>
  );
}

function TerminalInput({
  value,
  onChange,
  placeholder,
  required,
  type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <input
      type={type}
      required={required}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-[5px] px-3 py-2 text-[13px] outline-none"
      style={{
        backgroundColor: COLORS.term,
        border: `1px solid ${COLORS.border}`,
        color: COLORS.green,
      }}
    />
  );
}

function TerminalSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-[5px] px-3 py-2 text-[13px] outline-none"
      style={{
        backgroundColor: COLORS.term,
        border: `1px solid ${COLORS.border}`,
        color: COLORS.green,
      }}
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}
