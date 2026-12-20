"use client";

import React, { useEffect, useState } from "react";

const BG_IMAGES = [
  "/bechedaw-3d-1.jpg", // ৩ডি স্ট্যান্ড ব্যানার (6jHrW7Fjnn9ApNCC.jpg)
  "/bechedaw-3d-2.jpg", // ৩ডি মেটালিক ক্লোজ-আপ (2801817801246778040.jpg)
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const [activeIdx, setActiveIdx] = useState(0);

  // প্রতি ১২ সেকেন্ড পর পর ছবি অটোমেটিক স্মুথলি পরিবর্তন হবে
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev === 0 ? 1 : 0));
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen bg-slate-950 text-white selection:bg-emerald-500 selection:text-white">
      {/* 
        Tailwind-এর মাধ্যমে কাস্টম কীফ্রেম ও প্যানিং অ্যানিমেশন
        (আপনার global.css এ কোনো রুলস না থাকলেও এটি কাজ করবে)
      */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes panLeftToRight {
          0% {
            transform: translate3d(-6%, 0, 0) scale(1.1) rotate(-1deg);
          }
          50% {
            transform: translate3d(2%, -1%, 0) scale(1.03) rotate(0.5deg);
          }
          100% {
            transform: translate3d(6%, 0, 0) scale(1.1) rotate(1deg);
          }
        }
        @keyframes panRightToLeft {
          0% {
            transform: translate3d(6%, 0, 0) scale(1.1) rotate(1deg);
          }
          50% {
            transform: translate3d(-2%, 1%, 0) scale(1.03) rotate(-0.5deg);
          }
          100% {
            transform: translate3d(-6%, 0, 0) scale(1.1) rotate(-1deg);
          }
        }
        .anim-pan-ltr {
          animation: panLeftToRight 24s ease-in-out infinite alternate;
        }
        .anim-pan-rtl {
          animation: panRightToLeft 24s ease-in-out infinite alternate;
        }
      `}} />

      {/* Full-Screen 3D Background Images with smooth Cross-Fade and Moving Effect */}
      <div 
        aria-hidden="true" 
        className="pointer-events-none fixed inset-0 -z-30 select-none overflow-hidden bg-slate-950"
      >
        {/* ১ম ৩ডি ইমেজ: বাম থেকে ডানে মুভিং */}
        <div 
          className={`absolute inset-0 h-full w-full transition-opacity duration-[2500ms] ease-in-out ${
            activeIdx === 0 ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={BG_IMAGES[0]}
            alt="Bechedaw 3D Moving BG 1"
            className="anim-pan-ltr h-full w-full object-cover"
          />
        </div>

        {/* ২য় ৩ডি ইমেজ: ডান থেকে বামে মুভিং */}
        <div 
          className={`absolute inset-0 h-full w-full transition-opacity duration-[2500ms] ease-in-out ${
            activeIdx === 1 ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={BG_IMAGES[1]}
            alt="Bechedaw 3D Moving BG 2"
            className="anim-pan-rtl h-full w-full object-cover"
          />
        </div>

        {/* ডার্ক গ্রেডিয়েন্ট ওভারলে - যাতে ফোরগ্রাউন্ডের কনটেন্ট ও লেখা সুন্দর ও পরিষ্কার পড়া যায় */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950/50" />
      </div>

      {/* Website Content Area */}
      <div className="relative z-10 min-h-screen">
        {children}
      </div>
    </div>
  );
}