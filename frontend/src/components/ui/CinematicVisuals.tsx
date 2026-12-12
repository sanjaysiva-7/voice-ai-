import { useEffect, useRef, useState, type ReactNode } from "react";
import { VoiceWaveform } from "./Primitives";

export function AnimatedCounter({
  value,
  duration = 750,
}: {
  value: number;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const from = 0;
    const to = value;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  return <>{display.toLocaleString()}</>;
}

export function TiltSurface({
  children,
  className = "",
  intensity = 6,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState(
    "perspective(1000px) rotateX(0deg) rotateY(0deg)"
  );

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * intensity).toFixed(2);
    const ry = (px * intensity).toFixed(2);
    setTransform(`perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(4px)`);
  };

  const handleLeave = () => {
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)");
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform,
        transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      className={className}
    >
      {children}
    </div>
  );
}

export function BokehParticles() {
  const motes = [
    { top: "18%", left: "14%", size: "h-2 w-2", delay: "0s", color: "bg-rose-300/60" },
    { top: "68%", left: "26%", size: "h-2.5 w-2.5", delay: "1.6s", color: "bg-amber-200/55" },
    { top: "28%", left: "48%", size: "h-1.5 w-1.5", delay: "2.8s", color: "bg-white/60" },
    { top: "74%", left: "58%", size: "h-3 w-3", delay: "0.9s", color: "bg-pink-300/50" },
    { top: "22%", left: "82%", size: "h-2 w-2", delay: "3.4s", color: "bg-amber-100/60" },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {motes.map((m, i) => (
        <span
          key={i}
          style={{ top: m.top, left: m.left, animationDelay: m.delay }}
          className={`animate-bokeh absolute rounded-full blur-[1px] ${m.size} ${m.color}`}
        />
      ))}
    </div>
  );
}

export function ResolutionRing({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fecdd3" />
            <stop offset="50%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="8"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="animate-ring-reveal transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="font-display text-lg font-bold tabular-nums">
          <AnimatedCounter value={clamped} />%
        </span>
        <span className="text-[10px] font-medium text-rose-100">
          AI Solved
        </span>
      </div>
    </div>
  );
}

export function VoiceRibbonWave() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 overflow-hidden opacity-35"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className="animate-wave-flow h-full w-[200%]"
      >
        <path
          d="M0,64 C150,110 300,15 450,64 C600,110 750,15 900,64 C1050,110 1150,35 1200,64 L1200,120 L0,120 Z"
          fill="rgba(244,91,105,0.32)"
        />
      </svg>
      <svg
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className="animate-wave-flow-slow absolute inset-0 h-full w-[200%]"
      >
        <path
          d="M0,72 C180,25 360,110 540,68 C720,25 900,105 1080,68 C1140,55 1170,65 1200,72 L1200,120 L0,120 Z"
          fill="rgba(255,255,255,0.14)"
        />
      </svg>
    </div>
  );
}

export function CardBottomWave({
  fillFrom,
  fillTo,
  id,
}: {
  fillFrom: string;
  fillTo: string;
  id: string;
}) {
  return (
    <svg
      viewBox="0 0 400 44"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-9 w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={fillFrom} stopOpacity="0.65" />
          <stop offset="100%" stopColor={fillTo} stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <path
        d="M0,26 C85,6 165,40 260,22 C330,9 375,24 400,16 L400,44 L0,44 Z"
        fill={`url(#${id})`}
      />
    </svg>
  );
}

const SCENES = [
  {
    short: "Tanglish",
    lang: "Tanglish · Live Call",
    caller: "Caller (Priya N.)",
    callerLine: "“Vanakkam, Dr. Kavitha inniki morning irukangala?”",
    aiLine: "“Yes Priya! 10:30 AM & 11:45 AM slots open-aa irukku. Book pannattuma?”",
    outcome: "Confirmed · 10:30 AM",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    short: "English",
    lang: "English · Outbound",
    caller: "Caller (Karthik S.)",
    callerLine: "“Could we shift my cardiology review to 4:15 PM?”",
    aiLine: "“Done! Rescheduled with Dr. Vikram Rao for 4:15 PM and sent a WhatsApp confirmation.”",
    outcome: "Rescheduled · SMS Sent",
    badge: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    short: "Tamil",
    lang: "Tamil · Triage Guard",
    caller: "Caller (Arvind K.)",
    callerLine: "“Enakku romba chest tightness irukku, doctor-ta pesanum.”",
    aiLine: "“Connecting you directly to our duty nurse desk right now—please stay on the line.”",
    outcome: "Escalated · Staff Desk",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
  },
];

export function LiveCallSimulatorCard() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [typedLength, setTypedLength] = useState(0);
  const scene = SCENES[sceneIdx];

  useEffect(() => {
    const id = setInterval(() => {
      setSceneIdx((i) => (i + 1) % SCENES.length);
    }, 5200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setTypedLength(0);
    const full = scene.aiLine.length;
    let current = 0;
    const timer = setInterval(() => {
      current += 3;
      setTypedLength(Math.min(full, current));
      if (current >= full) clearInterval(timer);
    }, 24);
    return () => clearInterval(timer);
  }, [sceneIdx, scene.aiLine]);

  return (
    <TiltSurface intensity={5} className="w-full lg:w-[382px] shrink-0">
      <div className="animate-float-slow rounded-3xl border border-white/90 bg-white/95 p-5 text-[#1E1924] shadow-[0_28px_65px_-14px_rgba(23,12,24,0.52)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-700">
            <span className="relative flex h-2 w-2">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {scene.lang}
          </span>
          <VoiceWaveform bars={5} active />
        </div>

        <div key={sceneIdx} className="animate-cinematic-enter mt-3.5 space-y-2.5 text-xs">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/95 px-3.5 py-2.5">
            <span className="text-[11px] font-semibold text-slate-500">
              {scene.caller}
            </span>
            <p className="mt-0.5 leading-relaxed text-slate-800">{scene.callerLine}</p>
          </div>

          <div className="rounded-2xl border border-rose-100 bg-rose-50/90 px-3.5 py-2.5 min-h-[72px]">
            <span className="text-[11px] font-semibold text-[#B91C4D]">
              Ananya · AI Receptionist
            </span>
            <p className="mt-0.5 leading-relaxed text-[#3B1322]">
              {scene.aiLine.slice(0, typedLength)}
              {typedLength < scene.aiLine.length && (
                <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[#E11D48] animate-pulse rounded-xs" />
              )}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${scene.badge}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
              {scene.outcome}
            </span>
            <div className="inline-flex items-center gap-1 rounded-full bg-rose-50/80 p-1 border border-rose-100">
              {SCENES.map((s, i) => (
                <button
                  key={s.short}
                  type="button"
                  onClick={() => setSceneIdx(i)}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-all ${
                    i === sceneIdx
                      ? "bg-[#7B1E3A] text-white shadow-xs"
                      : "text-slate-500 hover:text-[#7B1E3A]"
                  }`}
                >
                  {s.short}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </TiltSurface>
  );
}

export function WaveformIllustration() {
  const heights = [14, 24, 34, 20, 44, 54, 40, 56, 42, 26, 36, 20, 14];
  return (
    <div
      className="flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-50/90 to-pink-100/60 border border-rose-100/80 shadow-inner"
      aria-hidden="true"
    >
      <div className="flex items-center gap-[3px]">
        {heights.map((h, i) => (
          <span
            key={i}
            style={{ height: `${h}px`, animationDelay: `${i * 85}ms` }}
            className="voice-bar w-[3px] rounded-full bg-gradient-to-t from-[#7B1E3A] via-[#E11D48] to-[#FDA4AF]"
          />
        ))}
      </div>
    </div>
  );
}

export function CalendarIllustration() {
  return (
    <svg
      viewBox="0 0 96 96"
      className="h-22 w-22 shrink-0 drop-shadow-[0_10px_18px_rgba(225,29,72,0.16)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="calHeader" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9F1239" />
          <stop offset="100%" stopColor="#F45B69" />
        </linearGradient>
      </defs>
      <g transform="rotate(7 48 48)">
        <rect x="14" y="18" width="68" height="62" rx="15" fill="#FFFFFF" stroke="#FED7AA" strokeWidth="2" />
        <path d="M14 32C14 24.27 20.27 18 28 18H68C75.73 18 82 24.27 82 32V36H14V32Z" fill="url(#calHeader)" />
        <rect x="29" y="11" width="6" height="13" rx="3" fill="#7B1E3A" />
        <rect x="61" y="11" width="6" height="13" rx="3" fill="#7B1E3A" />
        <circle cx="30" cy="48" r="2.5" fill="#FDBA74" />
        <circle cx="48" cy="48" r="2.5" fill="#FDBA74" />
        <circle cx="66" cy="48" r="2.5" fill="#FDBA74" />
        <circle cx="48" cy="61" r="13" fill="#FFF1F2" stroke="#FECDD3" strokeWidth="1.5" />
        <path
          d="M42.5 61L46.2 64.8L54 57"
          fill="none"
          stroke="#E11D48"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function PhoneBellIllustration() {
  return (
    <svg
      viewBox="0 0 96 96"
      className="h-22 w-22 shrink-0 drop-shadow-[0_10px_18px_rgba(109,40,217,0.18)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="phoneBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5B21B6" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <g transform="rotate(9 48 48)">
        <rect x="24" y="10" width="46" height="74" rx="13" fill="url(#phoneBody)" />
        <rect x="28" y="16" width="38" height="62" rx="9" fill="#FAF5FF" />
        <rect x="40" y="12.5" width="14" height="2" rx="1" fill="#C4B5FD" />
        <path
          d="M36 33C38 29 41 27 47 27C53 27 56 29 58 33"
          fill="none"
          stroke="#DDD6FE"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M47 32C42.58 32 39 35.58 39 40V48L36 51.5V53.5H58V51.5L55 48V40C55 35.58 51.42 32 47 32Z"
          fill="#E11D48"
        />
        <circle cx="47" cy="57" r="2.7" fill="#7B1E3A" />
      </g>
    </svg>
  );
}
