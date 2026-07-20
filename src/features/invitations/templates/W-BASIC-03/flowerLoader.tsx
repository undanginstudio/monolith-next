"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

/* ------------------------------------------------------------
    FLOWER LOADER — overlay penuh layar yang tampil sesaat di awal
    buka/refresh halaman: kelopak bunga ditaburkan/dilemparkan penuh
    ke seluruh layar, lalu jatuh & memudar oleh gravitasi, dan
    akhirnya overlay-nya sendiri fade out mengungkap halaman di
    baliknya.

    PENTING soal implementasi (setelah 2 bug sebelumnya):
    - TIDAK memakai `<style jsx>` / `<style jsx global>` sama sekali.
      Di Next.js 16 + Turbopack, styled-jsx bisa menghasilkan hash
      className yang berbeda antara render server & client walau
      isi CSS-nya identik, yang memicu hydration mismatch. Solusinya:
      pakai tag `<style>` biasa dengan teks CSS yang 100% statis
      (konstanta, tanpa loop/interpolation), supaya dijamin identik
      di server maupun client.
    - Hanya ADA SATU @keyframes (bukan satu per kelopak). Variasi
      posisi/rotasi tiap kelopak dikirim lewat CSS custom property
      (--x-start, --rot-mid, dst) di style inline tiap elemen —
      bukan dengan menyisipkan angka ke dalam teks <style>.
    - "prefers-reduced-motion" ditangani lewat CSS media query
      (bukan JS state), supaya tidak ada setState sinkron di dalam
      efek dan tidak ada risiko hydration mismatch dari matchMedia.
    ------------------------------------------------------------- */

const PETAL_COUNT = 200;
const DEFAULT_PETAL_SRC = "/assets/images/royal-java/kelopak-bunga.png";

interface FlowerLoaderProps {
  /** Path ke gambar kelopak bunga (PNG transparan). */
  petalSrc?: string;
}

type Petal = {
  xStart: number; // vw dari tengah layar
  xEnd: number; // vw dari tengah layar (posisi setelah jatuh)
  peakY: number; // vh, ketinggian puncak lemparan (negatif = naik ke atas layar)
  size: number; // px
  delay: number; // ms
  duration: number; // ms
  rotateStart: number; // deg
  rotateMid: number; // deg
  rotateEnd: number; // deg
  flip: boolean;
};

// Deterministic pseudo-random (seeded) — sama pola dengan yang dipakai
// di grassCanvas.tsx, supaya hasil konsisten & aman untuk SSR/hydration
// (tidak pakai Math.random langsung).
function seededRandom(seed: number) {
  const x = Math.sin(seed * 9999.7) * 43758.5453;
  return x - Math.floor(x);
}

const PETALS: Petal[] = Array.from({ length: PETAL_COUNT }, (_, i) => {
  const xStart = seededRandom(i * 1.7) * 100 - 50; // -50..50 vw, sebar penuh
  const drift = (seededRandom(i * 2.3) - 0.5) * 26; // geser dikit pas jatuh
  const rotateStart = Math.floor(seededRandom(i * 7.1) * 360);
  const rotateDir = seededRandom(i * 6.3) > 0.5 ? 1 : -1;
  // Puncak lemparan disebar dari jauh di atas layar (-95vh, hampir
  // menyentuh langit-langit) sampai sedikit di bawah tengah (20vh) —
  // supaya saat puncak animasi, kelopak memenuhi layar dari paling
  // atas sampai bawah, bukan menumpuk di satu ketinggian saja.
  const peakY = -95 + seededRandom(i * 9.7) * 115;
  return {
    xStart,
    xEnd: xStart + drift,
    peakY,
    size: 24 + seededRandom(i * 3.1) * 30, // 24-54px
    delay: Math.floor(seededRandom(i * 4.7) * 550),
    duration: 1500 + Math.floor(seededRandom(i * 5.9) * 700),
    rotateStart,
    rotateMid: rotateStart + 160 * rotateDir,
    rotateEnd: rotateStart + 380 * rotateDir,
    flip: seededRandom(i * 8.3) > 0.5,
  };
});

const LAST_END = Math.max(...PETALS.map((p) => p.delay + p.duration));
const FADE_MS = 550;
const HOLD_AFTER_MS = 150;
const TOTAL_MS = LAST_END + HOLD_AFTER_MS;
// Jaring pengaman keras — overlay wajib hilang sebelum ini, apapun
// yang terjadi, supaya tidak pernah nyangkut menutupi halaman.
const HARD_FAILSAFE_MS = TOTAL_MS + FADE_MS + 2500;

// Teks CSS 100% statis (konstanta, tidak ada loop/angka dinamis di
// dalamnya) — dijamin identik persis antara render server & client.
const STYLE_TEXT = `
@keyframes rjPetalThrow {
  0% { transform: translateX(var(--x-start)) translateY(55vh) scale(0.35) rotate(var(--rot-start)); opacity: 0; }
  12% { opacity: 1; }
  45% { transform: translateX(var(--x-start)) translateY(var(--peak-y)) scale(1) rotate(var(--rot-mid)); opacity: 1; }
  100% { transform: translateX(var(--x-end)) translateY(92vh) scale(0.5) rotate(var(--rot-end)); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .rj-petal { animation: none !important; opacity: 0 !important; }
}
`;

function FallbackGlyph({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      style={{ display: "block" }}
    >
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cx="30"
          cy="17"
          rx="9"
          ry="15"
          fill="#FFFFFF"
          stroke="rgba(60,60,40,0.15)"
          strokeWidth="0.5"
          transform={`rotate(${angle} 30 30)`}
        />
      ))}
      <circle cx="30" cy="30" r="7" fill="#B08D57" />
    </svg>
  );
}

export default function FlowerLoader({
  petalSrc = DEFAULT_PETAL_SRC,
}: FlowerLoaderProps) {
  const [phase, setPhase] = useState<"throwing" | "fading" | "done">(
    "throwing",
  );

  useEffect(() => {
    // Dibaca langsung di sini (bukan disimpan ke state) — hanya
    // dipakai untuk menentukan durasi timer, jadi tidak memicu
    // re-render lewat setState sinkron.
    let isReduced = false;
    try {
      isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      // matchMedia tidak tersedia — anggap saja motion normal
    }

    const throwPhaseMs = isReduced ? 200 : TOTAL_MS;

    const fadeTimer = setTimeout(() => setPhase("fading"), throwPhaseMs);
    const doneTimer = setTimeout(
      () => setPhase("done"),
      throwPhaseMs + FADE_MS,
    );
    const failsafeTimer = setTimeout(() => setPhase("done"), HARD_FAILSAFE_MS);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
      clearTimeout(failsafeTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "transparent",
        // Transparan sepenuhnya — halaman di baliknya (curtain yang
        // sedang membuka, dsb) tetap terlihat, cuma kelopak yang
        // melayang di atasnya. Tidak perlu blok klik karena tidak
        // ada apa pun yang ditutupi secara visual.
        pointerEvents: "none",
        opacity: phase === "fading" ? 0 : 1,
        transition: `opacity ${FADE_MS}ms ease`,
        overflow: "hidden",
      }}
    >
      {/* Tag <style> biasa, BUKAN <style jsx> — teks statis, tidak
          ada mekanisme hashing styled-jsx yang bisa berbeda antara
          server & client. */}
      <style>{STYLE_TEXT}</style>

      {PETALS.map((p, i) => (
        <div
          key={i}
          className="rj-petal"
          style={
            {
              position: "absolute",
              left: "50%",
              bottom: 0,
              opacity: 0,
              width: p.size,
              height: p.size,
              animationName: "rjPetalThrow",
              animationDuration: `${p.duration}ms`,
              animationTimingFunction: "cubic-bezier(0.25, 0.65, 0.4, 1)",
              animationFillMode: "forwards",
              animationDelay: `${p.delay}ms`,
              // CSS custom properties — variasi per kelopak dikirim
              // lewat sini, bukan lewat teks <style>.
              "--x-start": `${p.xStart}vw`,
              "--x-end": `${p.xEnd}vw`,
              "--peak-y": `${p.peakY}vh`,
              "--rot-start": `${p.rotateStart}deg`,
              "--rot-mid": `${p.rotateMid}deg`,
              "--rot-end": `${p.rotateEnd}deg`,
            } as CSSProperties
          }
        >
          {petalSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={petalSrc}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
                transform: p.flip ? "scaleX(-1)" : undefined,
                filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.12))",
              }}
            />
          ) : (
            <FallbackGlyph size={p.size} />
          )}
        </div>
      ))}
    </div>
  );
}
