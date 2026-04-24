"use client";
import React, { useState, useRef, useCallback } from "react";

// ─── Prize Data ────────────────────────────────────────────────────────────────
interface Prize {
  label: string;
  code: string;
  color: string;
  textColor: string;
  isWin: boolean;
}

const PRIZES: Prize[] = [
  { label: "10% İndirim",             code: "SAVE10",       color: "#5aacf0", textColor: "#fff",     isWin: true  },
  { label: "Ücretsiz Kargo",          code: "FREESHIP",     color: "#2ec4a0", textColor: "#fff",     isWin: true  },
  { label: "5% İndirim",              code: "SAVE5",        color: "#a78bfa", textColor: "#fff",     isWin: true  },
  { label: "Tekrar Dene!",            code: "",             color: "#e2e8f0", textColor: "#8a8aaa",  isWin: false },
  { label: "15% İndirim",             code: "SAVE15",       color: "#f59e0b", textColor: "#fff",     isWin: true  },
  { label: "10% İndirim",             code: "SAVE10C",      color: "#ec4899", textColor: "#fff",     isWin: true  },
  { label: "20% İndirim",             code: "SAVE20",       color: "#5aacf0", textColor: "#fff",     isWin: true  },
  { label: "Sonraki Siparişe Kargo",  code: "NEXTSHIP",     color: "#2ec4a0", textColor: "#fff",     isWin: true  },
  { label: "25% İndirim",             code: "SAVE25",       color: "#a78bfa", textColor: "#fff",     isWin: true  },
  { label: "Tekrar Dene!",            code: "",             color: "#e2e8f0", textColor: "#8a8aaa",  isWin: false },
  { label: "30% İndirim 🏆",          code: "GRAND30",      color: "#f59e0b", textColor: "#fff",     isWin: true  },
  { label: "10% İndirim",             code: "SAVE10B",      color: "#ec4899", textColor: "#fff",     isWin: true  },
];

const SLICE_COUNT = PRIZES.length; // 12
const SLICE_DEG = 360 / SLICE_COUNT; // 30°

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getWinningIndex(finalDeg: number): number {
  // Pointer is at top (270° in SVG coords). Normalise rotation to [0,360)
  const normalised = ((finalDeg % 360) + 360) % 360;
  // The slice that sits under the top pointer
  const raw = (360 - normalised) / SLICE_DEG;
  return Math.floor(raw) % SLICE_COUNT;
}

// ─── Component ─────────────────────────────────────────────────────────────────
export default function SpinToWin() {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [modal, setModal] = useState<{ open: boolean; prize: Prize | null }>({ open: false, prize: null });
  const [hasSpun, setHasSpun] = useState(false);
  const currentRotation = useRef(0);

  const spin = useCallback(() => {
    if (spinning) return;

    // Pick a random target slice
    const targetIndex = Math.floor(Math.random() * SLICE_COUNT);
    // Extra full rotations for drama (5-8 full turns)
    const extraTurns = (5 + Math.floor(Math.random() * 4)) * 360;
    // Offset so the pointer lands in the middle of the target slice
    const targetOffset = 360 - targetIndex * SLICE_DEG - SLICE_DEG / 2;
    const delta = extraTurns + targetOffset - (currentRotation.current % 360);
    const finalRotation = currentRotation.current + delta;

    currentRotation.current = finalRotation;
    setRotation(finalRotation);
    setSpinning(true);
    setHasSpun(true);

    // Duration matches CSS transition (5s)
    setTimeout(() => {
      setSpinning(false);
      const winIndex = getWinningIndex(finalRotation);
      setModal({ open: true, prize: PRIZES[winIndex] });
    }, 5100);
  }, [spinning]);

  const closeModal = () => setModal({ open: false, prize: null });

  // ─── SVG Wheel ───────────────────────────────────────────────────────────────
  const size = 420;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;

  function polarToCartesian(angle: number, radius: number) {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  }

  function slicePath(index: number) {
    const startAngle = index * SLICE_DEG;
    const endAngle = startAngle + SLICE_DEG;
    const start = polarToCartesian(startAngle, r);
    const end = polarToCartesian(endAngle, r);
    return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y} Z`;
  }

  function labelTransform(index: number) {
    const midAngle = index * SLICE_DEG + SLICE_DEG / 2;
    const labelR = r * 0.65;
    const pos = polarToCartesian(midAngle, labelR);
    return { x: pos.x, y: pos.y, rotate: midAngle - 90 };
  }

  return (
    <>
      {/* ─── Section ─────────────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden py-16 md:py-20"
        style={{
          /* CSS variables for easy brand customisation */
          ["--stw-primary" as string]: "#1a1a2e",
          ["--stw-secondary" as string]: "#5aacf0",
          ["--stw-accent" as string]: "#2ec4a0",
          ["--stw-font" as string]: "var(--font-sans)",
          background: "linear-gradient(160deg, #f0f8ff 0%, #fdfaf5 40%, #f0fdf9 100%)",
        }}
      >
        {/* Decorative orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full opacity-30"
            style={{ background: "radial-gradient(circle, rgba(90,172,240,0.3) 0%, transparent 70%)" }}
          />
          <div
            className="absolute -bottom-16 -right-16 w-[400px] h-[400px] rounded-full opacity-25"
            style={{ background: "radial-gradient(circle, rgba(46,196,160,0.3) 0%, transparent 70%)" }}
          />
        </div>

        <div className="relative z-10 max-w-[1024px] mx-auto px-5">
          {/* Header */}
          <div className="text-center mb-10">
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.06em] uppercase mb-4"
              style={{
                background: "rgba(90,172,240,0.1)",
                border: "1px solid rgba(90,172,240,0.25)",
                color: "#5aacf0",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#2ec4a0] animate-pulse" />
              Özel Kampanya
            </span>
            <h2
              className="text-[2.2rem] md:text-[3rem] font-bold leading-tight mb-3"
              style={{ letterSpacing: "-0.04em", color: "var(--stw-primary)" }}
            >
              Çevir &amp; Kazan!
            </h2>
            <p className="text-[16px] font-light max-w-md mx-auto" style={{ color: "#8a8aaa" }}>
              Çarkı çevir, sürpriz indirimler ve ücretsiz kargo fırsatlarını yakala.
            </p>
          </div>

          {/* Wheel + Pointer layout */}
          <div className="flex flex-col items-center gap-8">
            <div className="relative flex items-center justify-center">
              {/* ── Pointer (top) ── */}
              <div
                className="absolute z-20 top-0 left-1/2 -translate-x-1/2 -translate-y-1"
                style={{ filter: "drop-shadow(0 4px 8px rgba(26,26,46,0.25))" }}
              >
                <svg width="28" height="40" viewBox="0 0 28 40" fill="none">
                  <polygon points="14,38 2,4 26,4" fill="#1a1a2e" />
                  <polygon points="14,38 2,4 26,4" fill="url(#ptr-grad)" />
                  <defs>
                    <linearGradient id="ptr-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5aacf0" />
                      <stop offset="100%" stopColor="#1a1a2e" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* ── Wheel SVG ── */}
              <div
                className="relative"
                style={{
                  width: "min(420px, 90vw)",
                  height: "min(420px, 90vw)",
                  filter: "drop-shadow(0 16px 48px rgba(90,172,240,0.22))",
                }}
              >
                <svg
                  viewBox={`0 0 ${size} ${size}`}
                  width="100%"
                  height="100%"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: spinning
                      ? "transform 5s cubic-bezier(0.17, 0.67, 0.12, 1)"
                      : "none",
                    willChange: "transform",
                  }}
                >
                  {/* Outer ring */}
                  <circle cx={cx} cy={cy} r={r + 6} fill="none" stroke="rgba(90,172,240,0.2)" strokeWidth="12" />

                  {/* Slices */}
                  {PRIZES.map((prize, i) => (
                    <g key={i}>
                      <path d={slicePath(i)} fill={prize.color} stroke="#fff" strokeWidth="2" />
                      {/* Label */}
                      <text
                        x={labelTransform(i).x}
                        y={labelTransform(i).y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={prize.textColor}
                        fontSize={prize.label.length > 12 ? "9" : "10.5"}
                        fontWeight="600"
                        fontFamily="DM Sans, sans-serif"
                        transform={`rotate(${labelTransform(i).rotate}, ${labelTransform(i).x}, ${labelTransform(i).y})`}
                        style={{ pointerEvents: "none", userSelect: "none" }}
                      >
                        {prize.label.length > 16
                          ? prize.label.split(" ").map((word, wi) => (
                              <tspan key={wi} x={labelTransform(i).x} dy={wi === 0 ? "-6" : "12"}>
                                {word}
                              </tspan>
                            ))
                          : prize.label}
                      </text>
                    </g>
                  ))}

                  {/* Center hub */}
                  <circle cx={cx} cy={cy} r={36} fill="#1a1a2e" />
                  <circle cx={cx} cy={cy} r={30} fill="url(#hub-grad)" />
                  <defs>
                    <radialGradient id="hub-grad" cx="40%" cy="35%">
                      <stop offset="0%" stopColor="#5aacf0" />
                      <stop offset="100%" stopColor="#1a1a2e" />
                    </radialGradient>
                  </defs>
                  {/* Star icon in hub */}
                  <text x={cx} y={cy + 5} textAnchor="middle" dominantBaseline="middle" fontSize="22" style={{ userSelect: "none" }}>
                    ✦
                  </text>
                </svg>
              </div>
            </div>

            {/* Spin Button */}
            <button
              onClick={spin}
              disabled={spinning}
              className="relative inline-flex items-center justify-center gap-3 px-10 py-4 rounded-full text-white text-[16px] font-semibold tracking-[-0.01em] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: spinning
                  ? "linear-gradient(135deg, #8a8aaa 0%, #b0b0c8 100%)"
                  : "linear-gradient(135deg, #1a1a2e 0%, #2d2d4e 100%)",
                boxShadow: spinning ? "none" : "0 8px 32px rgba(26,26,46,0.22)",
                transform: spinning ? "scale(0.97)" : "scale(1)",
              }}
            >
              {spinning ? (
                <>
                  <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  </svg>
                  Çevriliyor…
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
                  </svg>
                  {hasSpun ? "Tekrar Çevir" : "Çarkı Çevir!"}
                </>
              )}
            </button>

            {/* Prize legend */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 w-full max-w-2xl mt-2">
              {PRIZES.map((prize, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12px] font-medium"
                  style={{
                    background: "rgba(255,255,255,0.7)",
                    border: "1px solid rgba(226,232,240,0.8)",
                    color: "#1a1a2e",
                  }}
                >
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ background: prize.color }}
                  />
                  {prize.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Modal ───────────────────────────────────────────────────────────── */}
      {modal.open && modal.prize && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(26,26,46,0.55)", backdropFilter: "blur(8px)" }}
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl overflow-hidden"
            style={{
              background: "#fff",
              boxShadow: "0 32px 80px rgba(26,26,46,0.22), 0 0 0 1px rgba(255,255,255,0.8)",
              animation: "modalPop 0.4s cubic-bezier(0.22,1,0.36,1) forwards",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top colour band */}
            <div
              className="h-2 w-full"
              style={{ background: "linear-gradient(90deg, #5aacf0 0%, #2ec4a0 50%, #a78bfa 100%)" }}
            />

            <div className="px-8 py-8 text-center">
              {modal.prize.isWin ? (
                <>
                  {/* Confetti emoji */}
                  <div className="text-5xl mb-4">🎉</div>
                  <h3
                    className="text-[1.6rem] font-bold mb-2"
                    style={{ letterSpacing: "-0.03em", color: "#1a1a2e" }}
                  >
                    Tebrikler!
                  </h3>
                  <p className="text-[15px] mb-6" style={{ color: "#8a8aaa" }}>
                    Kazandığın ödül:
                  </p>
                  <div
                    className="text-[1.25rem] font-bold mb-4 py-2 px-4 rounded-2xl"
                    style={{ background: "rgba(90,172,240,0.08)", color: "#1a1a2e" }}
                  >
                    {modal.prize.label}
                  </div>
                  <p className="text-[13px] mb-3" style={{ color: "#8a8aaa" }}>
                    Kupon kodun:
                  </p>
                  <div
                    className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl mb-6 select-all cursor-pointer"
                    style={{
                      background: "linear-gradient(135deg, #1a1a2e 0%, #2d2d4e 100%)",
                      color: "#fff",
                      letterSpacing: "0.12em",
                      fontSize: "1.1rem",
                      fontWeight: 700,
                    }}
                    onClick={() => navigator.clipboard?.writeText(modal.prize!.code)}
                    title="Kopyalamak için tıkla"
                  >
                    {modal.prize.code}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  </div>
                  <p className="text-[11px]" style={{ color: "#b0b0c8" }}>
                    Kodu kopyalamak için tıkla
                  </p>
                </>
              ) : (
                <>
                  <div className="text-5xl mb-4">😅</div>
                  <h3
                    className="text-[1.6rem] font-bold mb-2"
                    style={{ letterSpacing: "-0.03em", color: "#1a1a2e" }}
                  >
                    Üzgünüz!
                  </h3>
                  <p className="text-[15px] mb-6" style={{ color: "#8a8aaa" }}>
                    Bu sefer olmadı. Tekrar dene, şansın döner!
                  </p>
                </>
              )}

              <button
                onClick={closeModal}
                className="w-full py-3 rounded-2xl text-[14px] font-semibold transition-all duration-200 hover:scale-[1.02]"
                style={{
                  background: "linear-gradient(135deg, #1a1a2e 0%, #2d2d4e 100%)",
                  color: "#fff",
                  boxShadow: "0 6px 20px rgba(26,26,46,0.18)",
                }}
              >
                Alışverişe Devam Et →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal pop animation */}
      <style>{`
        @keyframes modalPop {
          from { opacity: 0; transform: scale(0.85) translateY(20px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </>
  );
}
