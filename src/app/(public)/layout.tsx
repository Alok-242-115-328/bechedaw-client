"use client";

import React from "react";

const BG_SLIDES = [
  "/bechedaw-3d-1.jpg",
  "/bechedaw-3d-2.jpg",
  "/bechedaw-3d-3.jpg",
  "/bechedaw-3d-4.jpg",
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <style jsx global>{`
        @keyframes bechedawSlideRight {
          0% {
            opacity: 0;
            transform: translate3d(-6%, 0, 0) scale(1.03);
          }
          8% {
            opacity: 1;
          }
          25% {
            opacity: 1;
          }
          33% {
            opacity: 0;
            transform: translate3d(6%, 0, 0) scale(1.03);
          }
          100% {
            opacity: 0;
            transform: translate3d(6%, 0, 0) scale(1.03);
          }
        }

        .bechedaw-bg-slide {
          animation: bechedawSlideRight 28s ease-in-out infinite;
          will-change: transform, opacity;
        }
      `}</style>

      {/* Fixed Moving 3D Background Layer (Light & Dark mode balanced) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        {BG_SLIDES.map((src, idx) => (
          <img
            key={src}
            src={src}
            alt=""
            style={{ animationDelay: `${idx * 7}s` }}
            className="bechedaw-bg-slide absolute inset-0 h-full w-full object-cover opacity-35 dark:opacity-50"
          />
        ))}

        {/* Soft contrast veil so foreground text stays readable in both modes */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/55 via-white/35 to-white/65 dark:from-slate-950/55 dark:via-slate-950/35 dark:to-slate-950/70" />
      </div>

      {children}
    </div>
  );
}