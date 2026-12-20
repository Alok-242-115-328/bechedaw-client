"use client";

import React from "react";

// ২টি মূল ৩ডি ছবি (আপনার public ফোল্ডারে bechedaw-3d-1.jpg এবং bechedaw-3d-2.jpg নামে সেভ করে রাখবেন)
const BG_IMAGES = [
  "/bechedaw-3d-1.jpg", // ৩ডি স্ট্যান্ড ব্যানার
  "/bechedaw-3d-2.jpg", // ৩ডি মেটালিক ক্লোজ-আপ
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950">
      <style jsx global>{`
        /* ১ম ছবি: বাম থেকে ডানে হেলে ধীর গতিতে মুভমেন্ট */
        @keyframes driftLeftToRight {
          0% {
            opacity: 0;
            transform: translate3d(-8%, 2%, 0) rotate(-3deg) scale(1.12);
          }
          8%, 45% {
            opacity: 1;
            transform: translate3d(2%, -1%, 0) rotate(1deg) scale(1.02);
          }
          52%, 100% {
            opacity: 0;
            transform: translate3d(10%, -3%, 0) rotate(3deg) scale(1.1);
          }
        }

        /* ২য় ছবি: ডান থেকে বামে হেলে ধীর গতিতে মুভমেন্ট */
        @keyframes driftRightToLeft {
          0%, 48% {
            opacity: 0;
            transform: translate3d(10%, -3%, 0) rotate(3deg) scale(1.12);
          }
          54%, 93% {
            opacity: 1;
            transform: translate3d(-2%, 1%, 0) rotate(-1deg) scale(1.02);
          }
          98%, 100% {
            opacity: 0;
            transform: translate3d(-10%, 3%, 0) rotate(-3deg) scale(1.1);
          }
        }

        .bg-3d-left {
          animation: driftLeftToRight 26s cubic-bezier(0.25, 1, 0.5, 1) infinite;
          will-change: transform, opacity;
        }

        .bg-3d-right {
          animation: driftRightToLeft 26s cubic-bezier(0.25, 1, 0.5, 1) infinite;
          will-change: transform, opacity;
        }
      `}</style>

      {/* Full 100% Opacity 3D Moving Background Container */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 select-none overflow-hidden"
      >
        {/* ১ম ছবি: বাম থেকে ডানে হেলে মুভিং */}
        <img
          src={BG_IMAGES[0]}
          alt="Bechedaw 3D Left"
          className="bg-3d-left absolute inset-0 h-full w-full object-cover opacity-100"
        />

        {/* ২য় ছবি: ডান থেকে বামে হেলে মুভিং */}
        <img
          src={BG_IMAGES[1]}
          alt="Bechedaw 3D Right"
          className="bg-3d-right absolute inset-0 h-full w-full object-cover opacity-100"
        />

        {/* প্রাকৃতিক ডার্ক মোড গ্রিন টিন্ট ওভারলে (যাতে ফোরগ্রাউন্ড আর ৩ডি ব্যাকগ্রাউন্ডের ব্লেন্ডিং প্রফেশনাল হয়) */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-slate-950/20 mix-blend-multiply" />
      </div>

      {/* Website Foreground Content (With shadow for readability) */}
      <div className="relative z-10 drop-shadow-2xl">
        {children}
      </div>
    </div>
  );
}