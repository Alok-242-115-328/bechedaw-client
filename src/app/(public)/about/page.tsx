"use client";

export default function AboutPage() {
  const highlights = [
    ["Trust", "Admin-reviewed sellers and listings."],
    ["Value", "Fair deals for buyers and sellers."],
    ["Sustainability", "Less waste through reuse."],
  ];

  return (
    <main className="container-shell py-14">
      <style jsx global>{`
        @property --glow-angle {
          syntax: "<angle>";
          initial-value: 0deg;
          inherits: false;
        }

        @keyframes borderGlowSpin {
          from {
            --glow-angle: 0deg;
          }
          to {
            --glow-angle: 360deg;
          }
        }

        @keyframes cardGlowPulse {
          0%, 100% {
            box-shadow: 0 0 0px rgba(16, 185, 129, 0);
          }
          20%, 35% {
            box-shadow: 0 0 26px rgba(16, 185, 129, 0.35), 0 0 8px rgba(45, 212, 191, 0.3);
          }
          55% {
            box-shadow: 0 0 0px rgba(16, 185, 129, 0);
          }
        }

        .glow-card-wrap {
          position: relative;
          border-radius: 1rem;
          padding: 2px;
          background: conic-gradient(
            from var(--glow-angle),
            transparent 0deg,
            transparent 220deg,
            #0f766e 265deg,
            #10b981 305deg,
            #5eead4 335deg,
            transparent 360deg
          );
          animation: borderGlowSpin 6s linear infinite, cardGlowPulse 6s ease-in-out infinite;
        }

        .glow-delay-1 {
          animation-delay: 0s, 0s;
        }
        .glow-delay-2 {
          animation-delay: -2s, 2s;
        }
        .glow-delay-3 {
          animation-delay: -4s, 4s;
        }

        .glow-avatar-ring {
          position: relative;
          border-radius: 9999px;
          padding: 4px;
          background: conic-gradient(
            from var(--glow-angle),
            rgba(16, 185, 129, 0.12) 0deg,
            rgba(16, 185, 129, 0.12) 200deg,
            #0f766e 250deg,
            #10b981 300deg,
            #5eead4 335deg,
            rgba(16, 185, 129, 0.12) 360deg
          );
          animation: borderGlowSpin 6s linear infinite;
          box-shadow: 0 0 28px rgba(16, 185, 129, 0.28);
        }

        .glow-dev-box {
          position: relative;
          border-radius: 1rem;
          padding: 2px;
          background: conic-gradient(
            from var(--glow-angle),
            rgba(16, 185, 129, 0.12) 0deg,
            rgba(16, 185, 129, 0.12) 210deg,
            #0f766e 260deg,
            #10b981 305deg,
            #5eead4 335deg,
            rgba(16, 185, 129, 0.12) 360deg
          );
          animation: borderGlowSpin 6s linear infinite;
          box-shadow: 0 0 24px rgba(16, 185, 129, 0.2);
        }
      `}</style>

      {/* Top Intro Section - Centered */}
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-sm font-semibold tracking-wide text-brand uppercase">
          About Bechedaw
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          A community marketplace for smarter reuse
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-slate-600 dark:text-slate-400">
          Bechedaw.com helps people buy and sell pre-owned goods safely within
          their community. We believe good products deserve a second life—and
          that local trade should be simple, transparent, and trustworthy.
        </p>
      </div>

      {/* 3 Highlight Boxes - Centered with Sequential Moving Green Glow */}
      <div className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-3">
        {highlights.map(([title, desc], idx) => (
          <div
            key={title}
            className={`glow-card-wrap glow-delay-${idx + 1} transition-transform duration-300 hover:-translate-y-1`}
          >
            <div className="flex h-full min-h-[168px] flex-col items-center justify-center rounded-[14px] bg-white p-7 text-center dark:bg-slate-950/95">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Developer Section */}
      <section className="mx-auto mt-16 flex max-w-md flex-col items-center">
        <p className="mb-6 text-xs font-semibold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
          Developed By
        </p>

        {/* Glowing Circular Photo */}
        <div className="glow-avatar-ring mb-6">
          <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900">
            {/* নিজের ছবি দিতে public/ ফোল্ডারে ছবি রেখে src="/developer.jpg" দিন */}
            <img
              src="/developer.jpg"
              alt="Alok Talukder"
              className="h-full w-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                const parent = target.parentElement;
                if (parent && !parent.querySelector(".dev-fallback")) {
                  const span = document.createElement("span");
                  span.className =
                    "dev-fallback font-display text-4xl font-bold text-emerald-600 dark:text-emerald-400";
                  span.textContent = "AT";
                  parent.appendChild(span);
                }
              }}
            />
          </div>
        </div>

        {/* Glowing Square Info Box */}
        <div className="glow-dev-box w-full max-w-xs">
          <div className="rounded-[14px] bg-white px-6 py-5 text-center dark:bg-slate-950/95">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Alok Talukder
            </h2>
            <p className="mt-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              Web Developer
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}