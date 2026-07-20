"use client";

import { useEffect, useRef } from "react";
import { Application, Assets, MeshPlane } from "pixi.js";

interface Props {
  src: string;
  side: "left" | "right";
}

// Atur di sini — angka ini yang paling gampang kamu tweak sampai
// tinggi curtain-nya pas sesuai selera.
const HEIGHT_VH = 0.8; // persentase dari tinggi layar
const HEIGHT_MAX_PX = 800; // batas maksimum dalam pixel

export default function CurtainCanvas({ src, side }: Props) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let app: Application | null = null;
    let destroyed = false;
    let plane: MeshPlane | null = null;
    let originalPositions: Float32Array | null = null;
    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;

    function getHeight() {
      return Math.min(window.innerHeight * HEIGHT_VH, HEIGHT_MAX_PX);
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

      const rect = container.current.getBoundingClientRect();
      const width = rect.width || window.innerWidth;
      const height = getHeight();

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

      container.current.appendChild(app.canvas);

      const texture = await Assets.load(src);

      const cols = 14;
      const rows = 12;

      plane = new MeshPlane({
        texture,
        verticesX: cols,
        verticesY: rows,
      });

      plane.width = width;
      plane.height = height;
      plane.x = 0;
      plane.y = -10;

      app.stage.addChild(plane);

      const { buffer } = plane.geometry.getAttribute("aPosition");
      originalPositions = Float32Array.from(buffer.data);

      let time = 0;

      app.ticker.add(() => {
        if (!plane || !originalPositions) return;

        time += 0.045;

        const positions = buffer.data as Float32Array;

        for (let row = 0; row <= rows; row++) {
          const t = row / rows;
          const amplitude = 55 * t * t;

          for (let col = 0; col <= cols; col++) {
            const u = col / cols;
            const phase = time + t * 3 + u * 4;

            const waveX =
              (Math.sin(phase) * 1 + Math.sin(phase * 1.9 + 1) * 0.5) *
              amplitude;

            const idx = (row * (cols + 1) + col) * 2;
            positions[idx] = originalPositions[idx] + waveX;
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
        const width = rect.width || window.innerWidth;
        const height = getHeight();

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
  }, [src, side]);

  return (
    <div
      ref={container}
      style={{
        position: "absolute",
        top: -10,
        [side === "left" ? "left" : "right"]: -60,
        width: "100%",
        height: `min(${HEIGHT_VH * 100}vh, ${HEIGHT_MAX_PX}px)`,
        pointerEvents: "none",
        zIndex: 1,
        overflow: "visible",
      }}
    />
  );
}
