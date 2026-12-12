import type { ReactNode } from "react";

export function VoiceWaveform({
  active = true,
  bars = 5,
  light = false,
  className = "",
}: {
  active?: boolean;
  bars?: number;
  light?: boolean;
  className?: string;
}) {
  const delays = ["0ms", "150ms", "300ms", "110ms", "250ms", "75ms", "200ms"];
  const heights = ["h-2.5", "h-4", "h-5", "h-3.5", "h-4", "h-3", "h-3.5"];

  return (
    <span
      className={`inline-flex items-center gap-[3px] h-5 ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: bars }).map((_, idx) => (
        <span
          key={idx}
          style={{
            animationDelay: delays[idx % delays.length],
            animationPlayState: active ? "running" : "paused",
          }}
          className={`w-[2.5px] rounded-full ${
            light
              ? "bg-gradient-to-t from-rose-300 via-rose-100 to-white"
              : "bg-gradient-to-t from-[#7B1E3A] via-[#E11D48] to-[#F45B69]"
          } ${heights[idx % heights.length]} ${
            active ? "voice-bar" : "opacity-35 scale-y-50"
          }`}
        />
      ))}
    </span>
  );
}

function formatStatusLabel(raw: string): string {
  const upper = raw.toUpperCase();
  if (upper === "AI_HANDLED") return "AI Handled";
  if (upper === "IN_PROGRESS") return "In Progress";
  if (upper === "SMS") return "SMS";
  return raw
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function StatusBadge({
  status,
  pulse = false,
}: {
  status: string;
  pulse?: boolean;
}) {
  const normalized = status.toUpperCase();
  let tone = "bg-slate-100 text-slate-700 border-slate-200/80";
  let dotColor = "bg-slate-400";

  if (
    [
      "CONFIRMED",
      "COMPLETED",
      "SENT",
      "ACTIVE",
      "ENABLED",
      "CONFIGURED",
      "AI_HANDLED",
      "EXISTING",
      "CREATED",
    ].includes(normalized)
  ) {
    tone = "bg-emerald-50 text-emerald-700 border-emerald-200/80";
    dotColor = "bg-emerald-500";
  } else if (
    ["PENDING", "PROCESSING", "IN_PROGRESS", "TRANSFERRED", "INBOUND"].includes(
      normalized
    )
  ) {
    tone = "bg-amber-50 text-amber-800 border-amber-200/80";
    dotColor = "bg-amber-500";
  } else if (
    ["CANCELLED", "FAILED", "DISABLED", "MISSED", "ERROR"].includes(normalized)
  ) {
    tone = "bg-rose-50 text-rose-700 border-rose-200/80";
    dotColor = "bg-rose-500";
  } else if (["OUTBOUND", "MOCK", "WHATSAPP", "SMS"].includes(normalized)) {
    tone = "bg-violet-50 text-violet-700 border-violet-200/80";
    dotColor = "bg-violet-500";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${tone}`}
    >
      <span className="relative flex h-1.5 w-1.5 shrink-0">
        {pulse && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-pulse-ring ${dotColor}`}
          />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${dotColor}`} />
      </span>
      {formatStatusLabel(status)}
    </span>
  );
}

export function GlassPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`surface-card rounded-3xl ${className}`}>{children}</div>;
}

type AccentTone =
  | "teal"
  | "sky"
  | "emerald"
  | "violet"
  | "rose"
  | "indigo"
  | "amber"
  | "cyan";

export function SectionHeader({
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  icon?: ReactNode;
  accent?: AccentTone;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-1">
      <div>
        <h2 className="font-editorial text-2xl font-semibold tracking-[-0.015em] text-[#1E1924]">
          {title}
        </h2>
        {description && (
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function AlertBanner({
  variant,
  children,
  action,
}: {
  variant: "error" | "success" | "info" | "warning";
  children: ReactNode;
  action?: ReactNode;
}) {
  const styles = {
    error: "border-rose-200 bg-gradient-to-r from-rose-50 to-pink-50/80 text-rose-800",
    success:
      "border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50/80 text-emerald-900",
    info: "border-rose-200/80 bg-gradient-to-r from-rose-50/90 via-white to-amber-50/60 text-[#4C1D2D]",
    warning:
      "border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/80 text-amber-900",
  }[variant];

  return (
    <div
      className={`animate-cinematic-enter flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs leading-relaxed shadow-xs ${styles}`}
    >
      <div className="flex-1">{children}</div>
      {action}
    </div>
  );
}

export const inputClass =
  "h-10 w-full rounded-xl border border-rose-200/80 bg-white/95 px-3.5 text-sm text-[#1E1924] placeholder:text-slate-400 shadow-[0_1px_2px_rgba(123,30,58,0.03)] transition-all duration-150 focus:border-[#E11D48] focus:outline-none focus:ring-3 focus:ring-rose-500/15";

export const selectClass =
  "h-10 w-full rounded-xl border border-rose-200/80 bg-white/95 px-3 text-sm text-[#1E1924] shadow-[0_1px_2px_rgba(123,30,58,0.03)] transition-all duration-150 focus:border-[#E11D48] focus:outline-none focus:ring-3 focus:ring-rose-500/15";

export const primaryBtnClass =
  "btn-smooth h-10 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B1E3A] via-[#B91C4D] to-[#F45B69] px-5 text-xs font-semibold text-white shadow-[0_10px_22px_-6px_rgba(185,28,77,0.45)] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap";

export const secondaryBtnClass =
  "btn-smooth h-10 inline-flex items-center justify-center gap-2 rounded-full border border-rose-200/90 bg-white/95 px-4 text-xs font-medium text-[#4C1D2D] shadow-[0_1px_3px_rgba(123,30,58,0.04)] hover:border-rose-300 hover:bg-rose-50/70 hover:text-[#7B1E3A] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap";

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
        checked
          ? "border-rose-200 bg-rose-50/70 shadow-xs"
          : "border-rose-100/80 bg-white/90 hover:border-rose-200"
      }`}
    >
      <div className="min-w-0">
        <span className="block text-xs font-semibold text-[#1E1924]">{label}</span>
        {description && (
          <span className="block text-[11px] text-slate-500">{description}</span>
        )}
      </div>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
          checked
            ? "bg-gradient-to-r from-[#7B1E3A] to-[#E11D48]"
            : "bg-slate-200"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 mt-0.5 ${
            checked ? "translate-x-4.5 ml-0.5" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}

const AVATAR_TONES = [
  "from-rose-500 to-[#7B1E3A]",
  "from-amber-500 to-rose-500",
  "from-violet-600 to-fuchsia-500",
  "from-emerald-500 to-teal-600",
  "from-sky-500 to-indigo-600",
];

export function AvatarInitials({
  name,
  index = 0,
}: {
  name: string;
  index?: number;
}) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`
      : (parts[0] ?? "P").slice(0, 2);

  const tone = AVATAR_TONES[index % AVATAR_TONES.length];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-bold uppercase text-white shadow-xs ${tone}`}
    >
      {initials}
    </span>
  );
}
