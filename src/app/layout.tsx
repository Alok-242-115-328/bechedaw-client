"use client";

import React, { useEffect, useState } from "react";

const BG_IMAGES = [
  "/bechedaw-3d-1.jpg",
  "/bechedaw-3d-2.jpg",
  "/bechedaw-3d-3.jpg",
  "/bechedaw-3d-4.jpg",
];

const STORAGE_KEY = "bechedaw-bg-opacity";

export function Moving3DBackground() {
  const [opacity, setOpacity] = useState<number>(35); // ডিফল্ট ৩৫%
  const [panelOpen, setPanelOpen] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed = Number(saved);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 100) {
          setOpacity(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleOpacityChange = (value: number) => {
    setOpacity(value);
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <>
      {/* Fixed Moving 3D Background + Moving Green Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @keyframes becFloatLtr {
                0% {
                  opacity: 0;
                  transform: translate3d(-8%, 1%, 0) rotate(-1.8deg) scale(1.08);
                }
                8%, 22% {
                  opacity: 1;
                }
                30% {
                  opacity: 0;
                  transform: translate3d(8%, -1%, 0) rotate(1.8deg) scale(1.04);
                }
                100% {
                  opacity: 0;
                  transform: translate3d(8%, -1%, 0) rotate(1.8deg) scale(1.04);
                }
              }

              @keyframes becFloatRtl {
                0% {
                  opacity: 0;
                  transform: translate3d(8%, -1%, 0) rotate(1.8deg) scale(1.08);
                }
                8%, 22% {
                  opacity: 1;
                }
                30% {
                  opacity: 0;
                  transform: translate3d(-8%, 1%, 0) rotate(-1.8deg) scale(1.04);
                }
                100% {
                  opacity: 0;
                  transform: translate3d(-8%, 1%, 0) rotate(-1.8deg) scale(1.04);
                }
              }

              @keyframes becGreenBlobOne {
                0%, 100% {
                  transform: translate3d(-10%, -5%, 0) scale(1);
                }
                50% {
                  transform: translate3d(18%, 12%, 0) scale(1.18);
                }
              }

              @keyframes becGreenBlobTwo {
                0%, 100% {
                  transform: translate3d(12%, 10%, 0) scale(1.05);
                }
                50% {
                  transform: translate3d(-16%, -10%, 0) scale(0.95);
                }
              }

              .bec-bg-ltr {
                animation: becFloatLtr 32s cubic-bezier(0.33, 1, 0.68, 1) infinite;
                will-change: transform, opacity;
              }

              .bec-bg-rtl {
                animation: becFloatRtl 32s cubic-bezier(0.33, 1, 0.68, 1) infinite;
                will-change: transform, opacity;
              }

              .bec-green-blob-1 {
                animation: becGreenBlobOne 16s ease-in-out infinite;
                will-change: transform;
              }

              .bec-green-blob-2 {
                animation: becGreenBlobTwo 20s ease-in-out infinite;
                will-change: transform;
              }
            `,
          }}
        />

        {/* Moving Green Glow Aura Layer (always subtle & alive) */}
        <div
          className="bec-green-blob-1 absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-emerald-500/20 blur-[100px] dark:bg-emerald-500/25"
        />
        <div
          className="bec-green-blob-2 absolute -right-24 -bottom-32 h-[460px] w-[460px] rounded-full bg-teal-400/20 blur-[110px] dark:bg-emerald-400/20"
        />

        {/* Dynamic Opacity Wrapper for 3D Images */}
        <div
          className="absolute inset-0 transition-opacity duration-200"
          style={{ opacity: (mounted ? opacity : 35) / 100 }}
        >
          {BG_IMAGES.map((src, idx) => (
            <img
              key={src}
              src={src}
              alt=""
              style={{ animationDelay: `${idx * 8}s` }}
              className={`${
                idx % 2 === 0 ? "bec-bg-ltr" : "bec-bg-rtl"
              } absolute inset-0 h-full w-full object-cover`}
            />
          ))}
        </div>

        {/* Soft contrast veil so text stays crisp in Light & Dark modes */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-transparent to-white/45 dark:from-slate-950/40 dark:via-transparent dark:to-slate-950/55" />
      </div>

      {/* Floating Regulator Ball (Bottom-Left so it doesn't collide with AssistantWidget) */}
      <div className="fixed bottom-5 left-5 z-50 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setPanelOpen((prev) => !prev)}
          title="Adjust background transparency"
          aria-label="Adjust background transparency"
          className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/60 bg-white/85 text-emerald-700 shadow-[0_0_20px_rgba(16,185,129,0.35)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-emerald-400 hover:shadow-[0_0_28px_rgba(16,185,129,0.55)] dark:bg-slate-950/85 dark:text-emerald-400"
        >
          <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-300 shadow-[0_0_12px_rgba(16,185,129,0.85)] transition-transform duration-300 group-hover:scale-110" />
        </button>

        {panelOpen && (
          <div className="flex w-52 flex-col gap-2 rounded-2xl border border-emerald-500/30 bg-white/90 p-3.5 shadow-xl backdrop-blur-md dark:bg-slate-900/90">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>BG Glow / Photo</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {opacity}%
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={opacity}
              onChange={(e) => handleOpacityChange(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-500 dark:bg-slate-700"
            />

            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
              <button
                type="button"
                onClick={() => handleOpacityChange(0)}
                className="hover:text-emerald-500"
              >
                Off
              </button>
              <button
                type="button"
                onClick={() => handleOpacityChange(35)}
                className="hover:text-emerald-500"
              >
                35%
              </button>
              <button
                type="button"
                onClick={() => handleOpacityChange(70)}
                className="hover:text-emerald-500"
              >
                70%
              </button>
              <button
                type="button"
                onClick={() => handleOpacityChange(100)}
                className="hover:text-emerald-500"
              >
                Max
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}