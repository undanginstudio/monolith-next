"use client";

import { useEffect, useRef } from "react";
import { Application, Assets, MeshPlane, Texture } from "pixi.js";

interface Props {
  src: string;
  /** Optional: nudge the strip left/right if you're layering multiple clumps. */
  align?: "left" | "center" | "right";
  /**
   * Mirror horizontal strip rumput ini (flip secara visual via CSS transform).
   * Berguna kalau ingin memakai satu aset yang sama untuk kedua sisi, tapi
   * elemen dekoratif di dalam tekstur (misal bunga) muncul di sisi yang
   * berlawanan pada strip kanan.
   */
  mirror?: boolean;
}

// Ini sekarang batas ATAS (cap) saja, bukan tinggi yang dipaksakan —
// tinggi sebenarnya mengikuti aspect ratio asli tekstur (lihat
// computeSize). Cap ini cuma jaga-jaga supaya strip tidak jadi raksasa
// kalau asetnya kebetulan sangat tinggi/sempit.
const MAX_HEIGHT_VH = 0.5; // persentase dari tinggi layar
const MAX_HEIGHT_PX = 480; // batas maksimum dalam pixel

// Seberapa besar bagian atas rumput yang di-fade supaya menyatu
// dengan gambar background (0.35 = 35% tinggi strip di-blend).
const FEATHER_TOP = 0.35;

// Seberapa dalam strip rumput "ditenggelamkan" ke bawah supaya
// bagian bawahnya menutupi tanah/path di gambar background, bukan
// terlihat mengambang dengan tepi kotak yang kelihatan. Makin besar
// angkanya, makin dalam rumput turun & makin banyak menutupi tanah.
const SINK_OFFSET_PX = 45;

// Simple deterministic pseudo-random generator (seeded) supaya tiap
// reload konsisten, tapi tiap kolom punya karakter gerak sendiri.
function seededRandom(seed: number) {
  const x = Math.sin(seed * 9999.7) * 43758.5453;
  return x - Math.floor(x);
}

export default function GrassCanvas({
  src,
  align = "center",
  mirror = false,
}: Props) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let app: Application | null = null;
    let destroyed = false;
    let plane: MeshPlane | null = null;
    let originalPositions: Float32Array | null = null;
    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;
    let texAspect = 1; // textureHeight / textureWidth, diisi setelah asset load

    // Per-kolom variasi acak — dibuat sekali saat init, dipakai selama animasi
    // supaya tiap "rumpun" rumput punya fase, kecepatan, dan amplitudo sendiri.
    let colPhaseOffset: number[] = [];
    let colSpeedMult: number[] = [];
    let colAmpMult: number[] = [];

    function getMaxHeight() {
      return Math.min(window.innerHeight * MAX_HEIGHT_VH, MAX_HEIGHT_PX);
    }

    function computeSize(containerWidth: number) {
      const maxWidth = containerWidth || window.innerWidth;
      const maxHeight = getMaxHeight();

      let width = maxWidth;
      let height = width * (texAspect || 1);

      if (height > maxHeight) {
        const scale = maxHeight / height;
        height = maxHeight;
        width = width * scale;
      }

      return { width, height };
    }

    function rebuildWave(width: number, height: number) {
      if (!plane) return;
      plane.width = width;
      plane.height = height;
      const { buffer } = plane.geometry.getAttribute("aPosition");
      originalPositions = Float32Array.from(buffer.data);
    }

    async function init() {
      if (!container.current) return;

      const texture: Texture = await Assets.load(src);
      texAspect = texture.height / texture.width;

      const rect = container.current.getBoundingClientRect();
      const { width, height } = computeSize(rect.width);

      app = new Application();

      await app.init({
        width,
        height,
        backgroundAlpha: 0,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      });

      if (destroyed || !container.current) {
        app.destroy(true);
        return;
      }

      container.current.style.width = `${width}px`;
      container.current.style.height = `${height}px`;

      container.current.appendChild(app.canvas);

      const cols = 24;
      const rows = 10;

      colPhaseOffset = Array.from(
        { length: cols + 1 },
        (_, i) => seededRandom(i * 3.1) * Math.PI * 2,
      );
      colSpeedMult = Array.from(
        { length: cols + 1 },
        (_, i) => 0.75 + seededRandom(i * 7.7) * 0.5,
      );
      colAmpMult = Array.from(
        { length: cols + 1 },
        (_, i) => 0.7 + seededRandom(i * 13.3) * 0.6,
      );

      plane = new MeshPlane({
        texture,
        verticesX: cols,
        verticesY: rows,
      });

      plane.width = width;
      plane.height = height;
      plane.x = 0;
      plane.y = 0;

      app.stage.addChild(plane);

      const { buffer } = plane.geometry.getAttribute("aPosition");
      originalPositions = Float32Array.from(buffer.data);

      let time = 0;

      app.ticker.add(() => {
        if (!plane || !originalPositions) return;

        time += 0.045;

        const gust =
          0.6 + 0.4 * Math.sin(time * 0.35) * Math.sin(time * 0.13 + 1.7);

        const positions = buffer.data as Float32Array;

        for (let row = 0; row <= rows; row++) {
          const t = 1 - row / rows;
          const heightCurve = t * t * t;

          for (let col = 0; col <= cols; col++) {
            const u = col / cols;
            const speed = colSpeedMult[col];
            const phase = time * speed + colPhaseOffset[col] + t * 3.5 + u * 5;

            const amplitude = 22 * heightCurve * colAmpMult[col] * gust;

            const waveX =
              (Math.sin(phase) * 1 +
                Math.sin(phase * 2.3 + colPhaseOffset[col]) * 0.4) *
              amplitude;

            const waveY = Math.abs(waveX) * 0.06;

            const idx = (row * (cols + 1) + col) * 2;
            positions[idx] = originalPositions[idx] + waveX;
            positions[idx + 1] = originalPositions[idx + 1] - waveY;
          }
        }

        buffer.update();
      });
    }

    function handleResize() {
      if (resizeTimeout) clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (!app || !container.current || !plane) return;

        const rect = container.current.getBoundingClientRect();
        const { width, height } = computeSize(rect.width);

        container.current.style.width = `${width}px`;
        container.current.style.height = `${height}px`;

        app.renderer.resize(width, height);
        rebuildWave(width, height);
      }, 150);
    }

    init();
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);

    return () => {
      destroyed = true;
      if (resizeTimeout) clearTimeout(resizeTimeout);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      app?.destroy(true);
    };
  }, [src, align]);

  // Offset kiri & kanan HARUS sama besarnya (simetris) supaya mirror
  // tekstur di sisi kanan benar-benar jadi cerminan sisi kiri.
  const SIDE_OFFSET = -23;
  const horizontal =
    align === "left"
      ? { left: SIDE_OFFSET }
      : align === "right"
        ? { right: SIDE_OFFSET }
        : { left: 0, right: 0 };

  const maskImage = `linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) ${
    FEATHER_TOP * 50
  }%, rgba(0,0,0,1) ${FEATHER_TOP * 100}%, rgba(0,0,0,1) 100%)`;

  return (
    <div
      ref={container}
      style={{
        position: "absolute",
        // Negatif = strip ditarik turun, menenggelamkan bagian bawahnya
        // ke dalam tanah/path pada gambar background supaya tidak
        // terlihat "mengambang" dengan tepi kotak yang jelas.
        bottom: -SINK_OFFSET_PX,
        ...horizontal,
        width: align === "center" ? "100%" : undefined,
        height: `min(${MAX_HEIGHT_VH * 100}vh, ${MAX_HEIGHT_PX}px)`,
        pointerEvents: "none",
        zIndex: 2,
        overflow: "visible",
        transform: mirror ? "scaleX(-1)" : undefined,
        transformOrigin: "center",
        WebkitMaskImage: maskImage,
        maskImage,
        WebkitMaskSize: "100% 100%",
        maskSize: "100% 100%",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
      }}
    />
  );
}
