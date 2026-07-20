"use client";

import { useEffect, useRef } from "react";

export interface PerchSpot {
  /** Posisi horizontal, dalam persen (0-1) dari lebar container. */
  x: number;
  /** Posisi vertikal, dalam persen (0-1) dari tinggi container. */
  y: number;
}

export interface BirdFlockConfig {
  /**
   * 8 frame sprite burung, urut. Frame index 0 WAJIB berupa pose
   * hinggap/diam (sayap menutup/istirahat) — frame ini yang dipakai
   * saat burung sedang benar-benar hinggap.
   */
  src: string[];
  /** Jumlah burung untuk config ini. Default: 2. */
  count?: number;
  /** Lebar render tiap burung dalam px. Default: 30. */
  width?: number;
  /** Kecepatan dasar terbang (px per frame, kira-kira @60fps). Default: 1. */
  speed?: number;
  /** Seberapa liar burung berbelok saat terbang bebas (0 = lurus, 1 = sangat liar). Default: 0.3. */
  wanderiness?: number;
  /** Frame per detik untuk siklus kepakan sayap saat terbang. Default: 10. */
  flapFPS?: number;
  /**
   * Titik-titik tempat burung BOLEH hinggap (mis. atap pendopo, kelopak
   * bunga). Kalau kosong/undefined, burung tidak akan pernah hinggap —
   * cuma terbang bebas terus. Koordinat dalam persen (0-1) dari
   * container pembungkus (sama seperti "area").
   */
  perchSpots?: PerchSpot[];
  /**
   * Rentang jeda (ms) antar "kesempatan" burung memutuskan mau terbang
   * menuju salah satu perchSpots atau tidak. Default: [4000, 9000].
   */
  perchCheckIntervalMs?: [number, number];
  /**
   * Peluang (0-1) burung benar-benar menuju perch spot tiap kali
   * "kesempatan" itu muncul. Default: 0.5 (50%).
   */
  perchChance?: number;
  /**
   * Rentang durasi (ms) burung diam hinggap di spot sebelum terbang
   * lagi. Default: [900, 2200].
   */
  perchDurationMs?: [number, number];
  /**
   * Area terbang BEBAS (bukan saat menuju perch spot), dalam persen
   * (0-1) dari container. Default: menyebar di seluruh container.
   */
  area?: { top?: number; bottom?: number; left?: number; right?: number };
  /**
   * Arah hadap default gambar sprite-nya (sebelum di-flip). Kalau
   * burungnya kelihatan "jalan mundur" (menghadap berlawanan dari arah
   * geraknya), berarti nilainya perlu dibalik.
   * Default: "right" (asumsi artwork asli menghadap kanan).
   */
  facingDirection?: "left" | "right";
  /**
   * Seberapa cepat burung "membelokkan badan" saat menuju perch spot,
   * dalam radian per ms. Lebih kecil = belokan lebih lebar/halus
   * (kelihatan seperti pesawat mendarat), lebih besar = langsung
   * membelok tajam ke arah target. Default: 0.0035.
   */
  turnRate?: number;
}

interface Props {
  birds: BirdFlockConfig[];
}

type BirdMode = "flying" | "approaching" | "perching";

type BirdState = {
  el: HTMLImageElement;
  x: number;
  y: number;
  angle: number; // radian, arah terbang saat ini
  frameIndex: number;
  lastFrameTime: number;
  mode: BirdMode;
  nextDecisionAt: number;
  perchUntil: number;
  target: { x: number; y: number } | null;
  frames: string[];
  speed: number;
  wanderiness: number;
  flapIntervalMs: number;
  bounds: { top: number; bottom: number; left: number; right: number };
  worldBounds: { top: number; bottom: number; left: number; right: number };
  perchSpotsPx: { x: number; y: number }[];
  perchCheckRange: [number, number];
  perchChance: number;
  perchDurationRange: [number, number];
  baseFacesLeft: boolean;
  turnRate: number;
};

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

// Sudut terpendek dari `from` menuju `to` (hasil selalu di rentang -PI..PI),
// dipakai supaya belokan burung selalu ambil arah yang paling singkat.
function shortestAngleDelta(from: number, to: number) {
  let delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

// Jarak (px) dari mana kecepatan mulai diperlambat saat mendekati
// perch spot, supaya "mendarat"-nya terasa melambat, bukan berhenti
// mendadak.
const LANDING_DECEL_DISTANCE = 60;
const LANDING_MIN_SPEED_FACTOR = 0.35;
const ARRIVE_THRESHOLD = 6;

function updateFrame(b: BirdState, now: number) {
  if (now - b.lastFrameTime >= b.flapIntervalMs) {
    b.lastFrameTime = now;
    b.frameIndex = (b.frameIndex + 1) % b.frames.length;
    b.el.src = b.frames[b.frameIndex];
  }
}

export default function FlyingBirds({ birds }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<BirdState[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const w = rect.width || window.innerWidth;
    const h = rect.height || window.innerHeight;

    const worldBounds = { top: 0, bottom: h, left: 0, right: w };

    const allBirds: BirdState[] = [];

    birds.forEach((flock) => {
      if (!flock.src || flock.src.length === 0) return;

      const count = flock.count ?? 2;
      const frames = flock.src;
      const speed = flock.speed ?? 1;
      const wanderiness = flock.wanderiness ?? 0.3;
      const flapFPS = flock.flapFPS ?? 10;
      const perchCheckRange = flock.perchCheckIntervalMs ?? [4000, 9000];
      const perchChance = flock.perchChance ?? 0.5;
      const perchDurationRange = flock.perchDurationMs ?? [900, 2200];
      const baseFacesLeft = flock.facingDirection === "left";
      const turnRate = flock.turnRate ?? 0.0035;
      const area = flock.area ?? {};
      const bounds = {
        top: h * (area.top ?? 0),
        bottom: h * (area.bottom ?? 1),
        left: w * (area.left ?? 0),
        right: w * (area.right ?? 1),
      };
      const perchSpotsPx = (flock.perchSpots ?? []).map((s) => ({
        x: s.x * w,
        y: s.y * h,
      }));

      for (let i = 0; i < count; i++) {
        const el = document.createElement("img");
        el.src = frames[0];
        el.alt = "";
        el.style.position = "absolute";
        el.style.left = "0";
        el.style.top = "0";
        el.style.width = `${flock.width ?? 30}px`;
        el.style.height = "auto";
        el.style.willChange = "transform";
        el.style.pointerEvents = "none";
        (el.style as CSSStyleDeclaration & { userSelect: string }).userSelect =
          "none";
        container.appendChild(el);

        allBirds.push({
          el,
          x: rand(bounds.left, bounds.right),
          y: rand(bounds.top, bounds.bottom),
          angle: rand(0, Math.PI * 2),
          frameIndex: 0,
          lastFrameTime: 0,
          mode: "flying",
          nextDecisionAt: performance.now() + rand(...perchCheckRange),
          perchUntil: 0,
          target: null,
          frames,
          speed,
          wanderiness,
          flapIntervalMs: 1000 / flapFPS,
          bounds,
          worldBounds,
          perchSpotsPx,
          perchCheckRange,
          perchChance,
          perchDurationRange,
          baseFacesLeft,
          turnRate,
        });
      }
    });

    stateRef.current = allBirds;

    let raf = 0;
    let lastTime = performance.now();

    function step(now: number) {
      // Clamp delta supaya tidak "melompat" kalau tab sempat di-background.
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;

      for (const b of stateRef.current) {
        if (b.mode === "perching") {
          // Diam total di perch spot, pakai frame pertama, sampai
          // perchUntil terlewati.
          if (now >= b.perchUntil) {
            b.mode = "flying";
            b.target = null;
            b.angle = rand(0, Math.PI * 2);
            b.nextDecisionAt = now + rand(...b.perchCheckRange);
          }
        } else if (b.mode === "approaching" && b.target) {
          // ===== MENUJU PERCH SPOT =====
          const dx = b.target.x - b.x;
          const dy = b.target.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist <= ARRIVE_THRESHOLD) {
            // Sampai — snap persis ke titik spot & mulai hinggap.
            b.x = b.target.x;
            b.y = b.target.y;
            b.mode = "perching";
            b.frameIndex = 0;
            b.el.src = b.frames[0];
            b.perchUntil = now + rand(...b.perchDurationRange);
          } else {
            const desiredAngle = Math.atan2(dy, dx);
            const delta = shortestAngleDelta(b.angle, desiredAngle);
            const maxTurn = b.turnRate * dt;
            b.angle +=
              Math.abs(delta) < maxTurn ? delta : Math.sign(delta) * maxTurn;

            const speedFactor =
              dist < LANDING_DECEL_DISTANCE
                ? LANDING_MIN_SPEED_FACTOR +
                  (1 - LANDING_MIN_SPEED_FACTOR) *
                    (dist / LANDING_DECEL_DISTANCE)
                : 1;

            const v = b.speed * speedFactor * (dt / 16.67);
            b.x += Math.cos(b.angle) * v;
            b.y += Math.sin(b.angle) * v;

            updateFrame(b, now);
          }
        } else {
          // ===== FLYING BEBAS =====
          b.angle += (Math.random() - 0.5) * b.wanderiness * (dt / 100);

          const vx = Math.cos(b.angle) * b.speed * (dt / 16.67);
          const vy = Math.sin(b.angle) * b.speed * (dt / 16.67);
          b.x += vx;
          b.y += vy;

          // Pantulkan arah kalau menyentuh batas area terbang bebas.
          if (b.x < b.bounds.left) {
            b.x = b.bounds.left;
            b.angle = Math.PI - b.angle;
          } else if (b.x > b.bounds.right) {
            b.x = b.bounds.right;
            b.angle = Math.PI - b.angle;
          }
          if (b.y < b.bounds.top) {
            b.y = b.bounds.top;
            b.angle = -b.angle;
          } else if (b.y > b.bounds.bottom) {
            b.y = b.bounds.bottom;
            b.angle = -b.angle;
          }

          updateFrame(b, now);

          // Cek kesempatan untuk menuju salah satu perch spot.
          if (now >= b.nextDecisionAt) {
            b.nextDecisionAt = now + rand(...b.perchCheckRange);
            if (b.perchSpotsPx.length > 0 && Math.random() < b.perchChance) {
              const spot =
                b.perchSpotsPx[
                  Math.floor(Math.random() * b.perchSpotsPx.length)
                ];
              b.mode = "approaching";
              b.target = spot;
            }
          }
        }

        const movingLeft = Math.cos(b.angle) < 0;
        // Kalau artwork aslinya sudah menghadap kiri, logic flip-nya
        // harus dibalik supaya burung tetap "menghadap" ke arah dia
        // benar-benar bergerak.
        const shouldFlip = b.baseFacesLeft ? !movingLeft : movingLeft;
        b.el.style.transform = `translate(${b.x}px, ${b.y}px)${
          shouldFlip ? " scaleX(-1)" : ""
        }`;
      }

      raf = requestAnimationFrame(step);
    }

    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      stateRef.current.forEach((b) => b.el.remove());
      stateRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [birds]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "visible",
        pointerEvents: "none",
      }}
    />
  );
}
