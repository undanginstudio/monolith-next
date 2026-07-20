"use client";

import { useEffect, useRef } from "react";
import { Application, Assets, Sprite, Texture } from "pixi.js";

export interface InsectConfig {
  src: string | string[];
  width?: number;
  count?: number;
  speed?: number;
  /** Seberapa meliuk lintasan terbangnya secara organik. Default: 0.6 */
  wanderiness?: number;
  flapFPS?: number;
  verticalBias?: number;
  headingOffsetDeg?: number;
  turnRate?: number;
}

interface Props {
  insects: InsectConfig[];
  className?: string;
  style?: React.CSSProperties;
}

interface InsectInstance {
  sprite: Sprite;
  frames: Texture[];
  flapFPS: number;
  speed: number;
  wanderiness: number;
  verticalBias: number;
  headingOffset: number;
  turnRate: number;
  baseScale: number;
  angle: number;
  wanderAngle: number;
  visualHeading: number;
  flapTimer: number;
  flapFrame: number;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function shortestAngleDiff(a: number, b: number) {
  let diff = (b - a) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export default function FlyingInsects({ insects, className, style }: Props) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let app: Application | null = null;
    let destroyed = false;
    let instances: InsectInstance[] = [];
    let resizeObserver: ResizeObserver | null = null;

    async function init() {
      if (!container.current) return;

      // Ukuran diambil dari CONTAINER (section hero), bukan window,
      // supaya serangga terkurung di area hero, bukan seluruh viewport.
      const rect = container.current.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));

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

      for (const cfg of insects) {
        const srcArray = Array.isArray(cfg.src) ? cfg.src : [cfg.src];
        const textures = await Promise.all(
          srcArray.map((s) => Assets.load(s) as Promise<Texture>),
        );

        const count = cfg.count ?? 1;
        const insectWidth = cfg.width ?? 40;

        for (let i = 0; i < count; i++) {
          const sprite = new Sprite(textures[0]);
          sprite.anchor.set(0.5);

          const baseScale = insectWidth / textures[0].width;
          sprite.scale.set(baseScale, baseScale);

          sprite.x = rand(0, width);
          sprite.y = rand(0, height);

          app.stage.addChild(sprite);

          const startAngle = rand(0, Math.PI * 2);

          instances.push({
            sprite,
            frames: textures,
            flapFPS: cfg.flapFPS ?? 10,
            speed: cfg.speed ?? 1,
            wanderiness: cfg.wanderiness ?? 0.6,
            verticalBias: cfg.verticalBias ?? 0.7,
            headingOffset: ((cfg.headingOffsetDeg ?? 90) * Math.PI) / 180,
            turnRate: cfg.turnRate ?? 7,
            baseScale,
            angle: startAngle,
            wanderAngle: rand(0, Math.PI * 2),
            visualHeading: startAngle,
            flapTimer: 0,
            flapFrame: 0,
          });
        }
      }

      let t = 0;

      app.ticker.add((ticker) => {
        const dt = ticker.deltaMS / 1000;
        t += dt;

        const w = app!.screen.width;
        const h = app!.screen.height;

        for (const inst of instances) {
          const { sprite } = inst;

          // Mengatur keliukan gerak agar radius putar melebar luas
          inst.wanderAngle += rand(-1, 1) * inst.wanderiness * dt * 0.8;
          inst.angle +=
            Math.sin(inst.wanderAngle) * inst.wanderiness * dt * 0.25;

          // Kecepatan lambat (26px/detik)
          const baseSpeed = 26 * inst.speed;
          const vx = Math.cos(inst.angle) * baseSpeed;
          const vy = Math.sin(inst.angle) * baseSpeed * inst.verticalBias;

          sprite.x += vx * dt;
          sprite.y += vy * dt;

          // Pantulan dinding mutlak di seluruh area canvas (= area hero)
          if (sprite.x < 0) {
            sprite.x = 0;
            inst.angle = Math.PI - inst.angle + rand(-0.2, 0.2);
          } else if (sprite.x > w) {
            sprite.x = w;
            inst.angle = Math.PI - inst.angle + rand(-0.2, 0.2);
          }

          if (sprite.y < 0) {
            sprite.y = 0;
            inst.angle = -inst.angle + rand(-0.2, 0.2);
          } else if (sprite.y > h) {
            sprite.y = h;
            inst.angle = -inst.angle + rand(-0.2, 0.2);
          }

          inst.angle = (inst.angle + Math.PI * 2) % (Math.PI * 2);

          // Rotasi visual halus mengikuti arah gerak
          const diff = shortestAngleDiff(inst.visualHeading, inst.angle);
          const smoothing = 1 - Math.exp(-inst.turnRate * dt);
          inst.visualHeading += diff * smoothing;

          sprite.rotation = inst.visualHeading + inst.headingOffset;

          // Animasi Kepakan Sayap
          let flutter = 1;
          if (inst.frames.length > 1) {
            inst.flapTimer += dt;
            const flapInterval = 1 / inst.flapFPS;
            if (inst.flapTimer >= flapInterval) {
              inst.flapTimer = 0;
              inst.flapFrame = (inst.flapFrame + 1) % inst.frames.length;
              sprite.texture = inst.frames[inst.flapFrame];
            }
          } else {
            flutter = 1 - Math.abs(Math.sin(t * inst.flapFPS)) * 0.35;
          }

          sprite.scale.x = inst.baseScale;
          sprite.scale.y = inst.baseScale * flutter;
        }
      });

      // Amati perubahan ukuran CONTAINER (bukan window) — menangani
      // perubahan tinggi hero akibat clamp()/breakpoint maupun resize window.
      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || !app) return;
        const cw = Math.max(1, Math.round(entry.contentRect.width));
        const ch = Math.max(1, Math.round(entry.contentRect.height));
        app.renderer.resize(cw, ch);
      });
      resizeObserver.observe(container.current);
    }

    init();

    return () => {
      destroyed = true;
      resizeObserver?.disconnect();
      instances = [];
      app?.destroy(true);
    };
  }, [insects]);

  return (
    <div
      ref={container}
      className={className}
      style={{
        // absolute (bukan fixed) + inset:0 relatif ke wrapper hero yang
        // sudah position:relative, sehingga area terbang serangga
        // otomatis terkurung di dalam section hero saja.
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 3,
        ...style,
      }}
    />
  );
}
