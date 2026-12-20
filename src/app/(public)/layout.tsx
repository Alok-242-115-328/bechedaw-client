"use client";

import React from "react";

// ৪টি ৩ডি ফটোর তালিকা (public/ ফোল্ডারে সেভ করে রাখতে হবে)
const BG_IMAGES = [
  "/bechedaw-3d-1.jpg", // ৩ডি স্ট্যান্ড ব্যানার
  "/bechedaw-3d-2.jpg", // থ্রিডি মেটালিক এঙ্গেলড
  "/bechedaw-3d-3.jpg", // ক্রিস্টাল গ্লাস থ্রিডি
  "/bechedaw-3d-4.jpg", // প্যানোরামিক গ্লোয়িং থ্রিডি
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <style jsx global>{`
        /* বাম থেকে ডানে টিল্ট হয়ে ভেসে যাওয়া অ্যানিমেশন */
        @keyframes floatLeftToRight {
          0% {
            opacity: 0;
            transform: translate3d(-10%, 2%, 0) rotate(-2deg) scale(1.05);
          }
          10%, 35% {
            opacity: 0.85;
            transform: translate3d(-2%, -1%, 0) rotate(-0.5deg) scale(1.01);
          }
          45%, 50% {
            opacity: 0;
            transform: translate3d(8%, -3%, 0) rotate(1.5deg) scale(1.04);
          }
          100% {
            opacity: 0;
          }
        }

        /* ডান থেকে বামে টিল্ট হয়ে ভেসে আসা অ্যানিমেশন */
        @keyframes floatRightToLeft {
          0% {
            opacity: 0;
            transform: translate3d(10%, -2%, 0) rotate(2deg) scale(1.05);
          }
          10%, 35% {
            opacity: 0.85;
            transform: translate3d(1%, 1%, 0) rotate(0.5deg) scale(1.01);
          }
          45%, 50% {
            opacity: 0;
            transform: translate3d(-8%, 3%, 0) rotate(-1.5deg) scale(1.04);
          }
          100% {
            opacity: 0;
          }
        }

        .slide-ltr {
          animation: floatLeftToRight 32s cubic-bezier(0.33, 1, 0.68, 1) infinite;
          will-change: transform, opacity;
        }

        .slide-rtl {
          animation: floatRightToLeft 32s cubic-bezier(0.33, 1, 0.68, 1) infinite;
          will-change: transform, opacity;
        }
      `}</style>

      {/* Dynamic 3D Background Layer (হাইলাইট ও স্পষ্ট দৃশ্যমান) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 select-none overflow-hidden"
      >
        {/* ১ম ছবি: বাম থেকে ডানে (স্ট্যান্ড ৩ডি ব্যানার) */}
        <img
          src={BG_IMAGES[0]}
          alt="Bechedaw 3D Sign"
          className="slide-ltr absolute inset-0 h-full w-full object-cover"
          style={{ animationDelay: "0s" }}
        />

        {/* ২য় ছবি: ডান থেকে বামে (মেটালিক ৩ডি) */}
        <img
          src={BG_IMAGES[1]}
          alt="Bechedaw 3D Metallic"
          className="slide-rtl absolute inset-0 h-full w-full object-cover"
          style={{ animationDelay: "8s" }}
        />

        {/* ৩য় ছবি: বাম থেকে ডানে (ক্রিস্টাল ৩ডি) */}
        <img
          src={BG_IMAGES[2]}
          alt="Bechedaw 3D Glass"
          className="slide-ltr absolute inset-0 h-full w-full object-cover"
          style={{ animationDelay: "16s" }}
        />

        {/* ৪র্থ ছবি: ডান থেকে বামে (প্যানোরামিক ৩ডি) */}
        <img
          src={BG_IMAGES[3]}
          alt="Bechedaw 3D Panoramic"
          className="slide-rtl absolute inset-0 h-full w-full object-cover"
          style={{ animationDelay: "24s" }}
        />

        {/* হালকা গ্লোয়িং ও কনট্রাস্ট ওভারলে (যাতে ফন্টও পড়া যায়, ৩ডিও স্পষ্ট থাকে) */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-white/30 dark:from-slate-950/40 dark:via-transparent dark:to-slate-950/50 backdrop-blur-[1px]" />
      </div>

      {/* Foreground Website Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}