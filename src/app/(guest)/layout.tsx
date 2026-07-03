"use client";

import React from "react";
import { ReactLenis } from "lenis/react";

export default function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ReactLenis root options={{ lerp: 0.1, duration: 1.5, smoothWheel: true }}>
      {/* We add a min-h-screen to ensure lenis has a scrollable canvas if needed */}
      <div className="min-h-screen bg-slate-50 selection:bg-[#7A8F81] selection:text-white">
        {children}
      </div>
    </ReactLenis>
  );
}
