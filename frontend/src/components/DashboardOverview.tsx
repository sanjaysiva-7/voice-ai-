import { useCallback, useEffect, useState } from "react";
import { DEMO_OVERVIEW } from "../data/demoData";
import { fetchDashboardOverview } from "../services/dashboardApi";
import type { DashboardOverviewResponse } from "../types/dashboard";
import {
  AnimatedCounter,
  BokehParticles,
  CalendarIllustration,
  CardBottomWave,
  LiveCallSimulatorCard,
  PhoneBellIllustration,
  ResolutionRing,
  TiltSurface,
  VoiceRibbonWave,
  WaveformIllustration,
} from "./ui/CinematicVisuals";
import {
  ActivityIcon,
  BellIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  HeadsetIcon,
  PhoneCallIcon,
  PlayIcon,
  RadioIcon,
  RefreshIcon,
  SparklesIcon,
  UsersIcon,
  XIcon,
} from "./ui/Icons";
import {
  AlertBanner,
  GlassPanel,
  StatusBadge,
  VoiceWaveform,
  secondaryBtnClass,
} from "./ui/Primitives";

interface Props {
  clinicId: string;
  apiToken: string;
  demoMode?: boolean;
  onEnableDemo?: () => void;
  onNavigate?: (
    section:
      | "overview"
      | "appointments"
      | "patients"
      | "clinic"
      | "receptionist"
      | "calls"
      | "notifications"
      | "telephony"
  ) => void;
}

const CARD_THEMES: Record<
  string,
  { bg: string; value: string; iconBg: string }
> = {
  "Total Patients": {
    bg: "from-rose-50/95 via-white to-pink-50/80 border-rose-200/80",
    value: "text-[#7B1E3A]",
    iconBg: "bg-rose-100 text-[#B91C4D]",
  },
  "Today's Appointments": {
    bg: "from-amber-50/90 via-white to-orange-50/75 border-amber-200/80",
    value: "text-amber-900",
    iconBg: "bg-amber-100 text-amber-700",
  },
  Upcoming: {
    bg: "from-violet-50/90 via-white to-purple-50/75 border-violet-200/80",
    value: "text-violet-900",
    iconBg: "bg-violet-100 text-violet-700",
  },
  Completed: {
    bg: "from-emerald-50/90 via-white to-teal-50/75 border-emerald-200/80",
    value: "text-emerald-800",
    iconBg: "bg-emerald-100 text-emerald-700",
  },
  Cancelled: {
    bg: "from-rose-50/95 via-white to-red-50/75 border-rose-200/80",
    value: "text-rose-800",
    iconBg: "bg-rose-100 text-rose-700",
  },
  "Total AI Calls": {
    bg: "from-fuchsia-50/85 via-white to-rose-50/75 border-fuchsia-200/80",
    value: "text-[#7B1E3A]",
    iconBg: "bg-fuchsia-100 text-fuchsia-700",
  },
  "AI Handled": {
    bg: "from-teal-50/90 via-white to-emerald-50/75 border-teal-200/80",
    value: "text-teal-800",
    iconBg: "bg-teal-100 text-teal-700",
  },
  Transferred: {
    bg: "from-orange-50/90 via-white to-amber-50/75 border-orange-200/80",
    value: "text-orange-900",
    iconBg: "bg-orange-100 text-orange-700",
  },
  "Missed / Failed Calls": {
    bg: "from-pink-50/90 via-white to-rose-50/75 border-pink-200/80",
    value: "text-rose-800",
    iconBg: "bg-pink-100 text-rose-700",
  },
  "Pending Notifications": {
    bg: "from-indigo-50/85 via-white to-violet-50/75 border-indigo-200/80",
    value: "text-indigo-900",
    iconBg: "bg-indigo-100 text-indigo-700",
  },
};

export function DashboardOverview({
  clinicId,
  apiToken,
  demoMode = false,
  onEnableDemo,
  onNavigate,
}: Props) {
  const [data, setData] = useState<DashboardOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chartSeries, setChartSeries] = useState<"both" | "appointments" | "calls">("both");
  const [scheduleFilter, setScheduleFilter] = useState<"ALL" | "CONFIRMED" | "PENDING">("ALL");
  const [spotlight, setSpotlight] = useState<{ x: number; y: number } | null>(null);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const loadOverview = useCallback(() => {
    if (demoMode) {
      setData({ ...DEMO_OVERVIEW, clinic_id: clinicId || DEMO_OVERVIEW.clinic_id });
      setError(null);
      setLoading(false);
      return () => {};
    }
    if (!apiToken.trim()) {
      setData(null);
      setError(null);
      setLoading(false);
      return () => {};
    }
    let active = true;
    setLoading(true);
    setError(null);
    fetchDashboardOverview(clinicId, apiToken)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load overview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [clinicId, apiToken, demoMode]);

  useEffect(() => loadOverview(), [loadOverview]);

  if (!apiToken.trim() && !demoMode) {
    return (
      <div className="space-y-6">
        {/* Cinematic Clinic Reception Hero Banner */}
        <div
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={() => setSpotlight(null)}
          className="hero-velvet-gradient relative overflow-hidden rounded-3xl p-7 sm:p-10 text-white shadow-[0_28px_68px_-20px_rgba(95,22,48,0.52)]"
        >
          {/* Background architectural luxury clinic photo with slow Ken Burns motion */}
          <img
            src="/clinic-hero.jpg"
            alt=""
            className="animate-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-85"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#161829] via-[#261629]/88 to-[#3D1628]/25" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B1221]/70 via-transparent to-transparent" />
          {spotlight && (
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                background: `radial-gradient(460px circle at ${spotlight.x}px ${spotlight.y}px, rgba(255, 228, 230, 0.14), transparent 65%)`,
              }}
            />
          )}
          <BokehParticles />
          <VoiceRibbonWave />

          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-lg space-y-4">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-rose-200/25 bg-[#461A2C]/75 px-3.5 py-1.5 text-[11px] font-medium text-rose-100 backdrop-blur-md">
                <VoiceWaveform bars={4} active light />
                Clinic Reception Desk
              </div>

              <div>
                <h2 className="font-editorial text-3xl font-semibold tracking-[-0.02em] sm:text-[42px] leading-[1.12]">
                  Warm, Effortless Care for{" "}
                  <span className="relative inline-block pb-2 text-[#FF6B78] italic">
                    {clinicId}
                    <svg
                      viewBox="0 0 180 12"
                      className="absolute left-0 right-0 bottom-0 h-2.5 w-full text-[#FF6B78]"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2,8 Q90,1 178,7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h2>
              </div>

              <p className="text-sm leading-relaxed text-rose-100/90">
                Use <span className="font-semibold text-white">Connect Clinic</span> in the top bar
                for live data, or open the sample workspace to preview every screen.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {onEnableDemo && (
                  <button
                    type="button"
                    onClick={onEnableDemo}
                    className="btn-smooth inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F45B69] to-[#E11D48] px-6 py-3 text-xs font-bold text-white shadow-[0_14px_30px_-8px_rgba(244,91,105,0.65)] hover:brightness-105"
                  >
                    <PlayIcon className="h-3.5 w-3.5" />
                    Explore Interactive Demo
                  </button>
                )}
                <span className="rounded-full border border-white/20 bg-[#1B1626]/70 px-4 py-2.5 text-xs font-medium text-rose-100 backdrop-blur-md">
                  Tamil · Tanglish · English
                </span>
              </div>
            </div>

            <LiveCallSimulatorCard />
          </div>
        </div>

        {/* 3 Pastel Illustrated Feature Cards with 3D Tilt */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <TiltSurface intensity={5}>
            <div
              style={{ animationDelay: "60ms" }}
              className="animate-card-stagger surface-card-hover relative overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-white to-rose-50/90 p-5 pb-7 shadow-xs h-full"
            >
              <CardBottomWave id="waveRose" fillFrom="#FECDD3" fillTo="#FDA4AF" />
              <div className="relative flex items-center justify-between gap-3">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 border border-rose-100 text-[#B91C4D]">
                    <HeadsetIcon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#1E1924]">
                    Smart Voice Triage
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Handles inbound patient calls in Tamil, Tanglish, and English with natural warmth.
                  </p>
                </div>
                <WaveformIllustration />
              </div>
            </div>
          </TiltSurface>

          <TiltSurface intensity={5}>
            <div
              style={{ animationDelay: "140ms" }}
              className="animate-card-stagger surface-card-hover relative overflow-hidden rounded-3xl border border-amber-100 bg-gradient-to-br from-white via-white to-amber-50/90 p-5 pb-7 shadow-xs h-full"
            >
              <CardBottomWave id="waveAmber" fillFrom="#FDE68A" fillTo="#FDBA74" />
              <div className="relative flex items-center justify-between gap-3">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 border border-amber-100 text-[#B91C4D]">
                    <CalendarIcon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#1E1924]">
                    Instant Slot Booking
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Checks live doctor availability and confirms visits with zero double-booking.
                  </p>
                </div>
                <CalendarIllustration />
              </div>
            </div>
          </TiltSurface>

          <TiltSurface intensity={5}>
            <div
              style={{ animationDelay: "220ms" }}
              className="animate-card-stagger surface-card-hover relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-white to-violet-50/90 p-5 pb-7 shadow-xs h-full"
            >
              <CardBottomWave id="waveViolet" fillFrom="#DDD6FE" fillTo="#C4B5FD" />
              <div className="relative flex items-center justify-between gap-3">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 border border-violet-100 text-violet-700">
                    <BellIcon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#1E1924]">
                    Automated Reminders
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Sends timely SMS and WhatsApp confirmations 24h and 2h before consultations.
                  </p>
                </div>
                <PhoneBellIllustration />
              </div>
            </div>
          </TiltSurface>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-44 rounded-3xl bg-gradient-to-r from-rose-100 via-pink-50 to-amber-100 animate-pulse" />
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl border border-rose-100 bg-white/80 animate-pulse"
            />
          ))}
        </div>
        <div className="h-52 rounded-2xl border border-rose-100 bg-white/80 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <AlertBanner
        variant="warning"
        action={
          <button type="button" onClick={loadOverview} className={secondaryBtnClass}>
            <RefreshIcon className="h-3.5 w-3.5" />
            Retry
          </button>
        }
      >
        <span>
          {error} (Ensure clinic &apos;{clinicId}&apos; is configured and your token is valid.)
        </span>
      </AlertBanner>
    );
  }

  if (!data) return null;

  const maxBar = Math.max(
    1,
    ...data.activity_series.map((p) => Math.max(p.appointments, p.calls))
  );

  const totalAppts7d = data.activity_series.reduce((sum, p) => sum + p.appointments, 0);
  const totalCalls7d = data.activity_series.reduce((sum, p) => sum + p.calls, 0);

  const aiResolutionRate =
    data.total_ai_calls > 0
      ? Math.round((data.successful_ai_calls / data.total_ai_calls) * 100)
      : 0;

  const cards = [
    { label: "Total Patients", value: data.total_patients, icon: UsersIcon, note: "Registered", ratio: 100, bar: "from-[#7B1E3A] to-[#F45B69]" },
    { label: "Today's Appointments", value: data.todays_appointments, icon: CalendarIcon, note: "Scheduled", ratio: Math.min(100, Math.round((data.todays_appointments / Math.max(1, data.upcoming_appointments)) * 100)), bar: "from-amber-500 to-orange-400" },
    { label: "Upcoming", value: data.upcoming_appointments, icon: ClockIcon, note: "Next 7 days", ratio: 78, bar: "from-violet-500 to-purple-400" },
    { label: "Completed", value: data.completed_appointments, icon: CheckIcon, note: "Fulfilled", ratio: data.todays_appointments > 0 ? Math.min(100, Math.round((data.completed_appointments / data.todays_appointments) * 100)) : 0, bar: "from-emerald-500 to-teal-400" },
    { label: "Cancelled", value: data.cancelled_appointments, icon: XIcon, note: "Released", ratio: data.todays_appointments > 0 ? Math.min(100, Math.round((data.cancelled_appointments / data.todays_appointments) * 100)) : 0, bar: "from-rose-500 to-pink-400" },
    { label: "Total AI Calls", value: data.total_ai_calls, icon: PhoneCallIcon, note: "Voice sessions", ratio: 100, bar: "from-fuchsia-500 to-rose-400" },
    { label: "AI Handled", value: data.successful_ai_calls, icon: SparklesIcon, note: `${aiResolutionRate}% solved`, ratio: aiResolutionRate, bar: "from-teal-500 to-emerald-400" },
    { label: "Transferred", value: data.transferred_calls, icon: RadioIcon, note: "To staff desk", ratio: data.total_ai_calls > 0 ? Math.min(100, Math.round((data.transferred_calls / data.total_ai_calls) * 100)) : 0, bar: "from-orange-500 to-amber-400" },
    { label: "Missed / Failed Calls", value: data.failed_calls, icon: ActivityIcon, note: "Attention", ratio: data.total_ai_calls > 0 ? Math.min(100, Math.round((data.failed_calls / data.total_ai_calls) * 100)) : 0, bar: "from-pink-500 to-rose-400" },
    { label: "Pending Notifications", value: data.pending_notifications, icon: BellIcon, note: "Queued alerts", ratio: 35, bar: "from-indigo-500 to-violet-400" },
  ];

  const filteredSchedule = data.todays_schedule.filter((a) =>
    scheduleFilter === "ALL" ? true : a.appointment_status === scheduleFilter
  );

  return (
    <div className="space-y-6">
      {/* Cinematic Clinic Hero Banner */}
      <div
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setSpotlight(null)}
        className="hero-velvet-gradient relative overflow-hidden rounded-3xl p-6 sm:p-8 pb-12 text-white shadow-[0_24px_60px_-20px_rgba(95,22,48,0.48)]"
      >
        <img
          src="/clinic-hero.jpg"
          alt=""
          className="animate-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-70"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#161829] via-[#3A1628]/88 to-[#591C34]/45" />
        {spotlight && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background: `radial-gradient(460px circle at ${spotlight.x}px ${spotlight.y}px, rgba(255, 228, 230, 0.14), transparent 65%)`,
            }}
          />
        )}
        <BokehParticles />
        <VoiceRibbonWave />

        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200/25 bg-[#461A2C]/75 px-3 py-1 font-mono text-[11px] text-rose-100 backdrop-blur-md">
              <VoiceWaveform bars={4} active light />
              <span>
                {data.clinic_id} • {data.timezone}
              </span>
            </div>
            <h2 className="font-editorial text-2xl font-semibold tracking-[-0.015em] sm:text-3xl">
              {data.clinic_name}
            </h2>
            <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
              Live clinic overview — real-time patient schedule, multilingual voice calls, and
              automated appointment confirmations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-2xl border border-white/25 bg-[#2A1322]/65 p-2.5 backdrop-blur-md shadow-lg">
              <ResolutionRing percent={aiResolutionRate} />
            </div>
            <button
              type="button"
              onClick={loadOverview}
              className="btn-smooth inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/25"
            >
              <RefreshIcon className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Colorful Animated Count-Up Metric Grid */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card, index) => {
          const CardIcon = card.icon;
          const theme = CARD_THEMES[card.label] ?? {
            bg: "from-rose-50 via-white to-rose-50 border-rose-200",
            value: "text-[#1E1924]",
            iconBg: "bg-rose-100 text-[#7B1E3A]",
          };
          return (
            <div
              key={card.label}
              style={{ animationDelay: `${index * 45}ms` }}
              className={`animate-card-stagger surface-card-hover relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 shadow-[0_8px_24px_-14px_rgba(123,30,58,0.14)] ${theme.bg}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-slate-600 leading-snug">{card.label}</p>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${theme.iconBg}`}
                >
                  <CardIcon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p
                className={`mt-2 font-display text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl ${theme.value}`}
              >
                <AnimatedCounter value={card.value} />
              </p>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-400">{card.note}</span>
                <span className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200/70">
                  <span
                    style={{ width: `${Math.max(8, card.ratio)}%` }}
                    className={`block h-full rounded-full bg-gradient-to-r ${card.bar}`}
                  />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 7-Day Activity Visualizer */}
      <GlassPanel className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#1E1924]">
              7-Day Appointments &amp; Calls Activity
            </h3>
            <p className="text-xs text-slate-500">
              <span className="font-semibold text-[#7B1E3A]">{totalAppts7d}</span> appointments ·{" "}
              <span className="font-semibold text-violet-700">{totalCalls7d}</span> voice calls this week
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border border-rose-100 bg-rose-50/50 p-1 text-[11px] font-medium">
              {(
                [
                  { id: "both", label: "Combined" },
                  { id: "appointments", label: "Appointments" },
                  { id: "calls", label: "AI Calls" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChartSeries(tab.id)}
                  className={`rounded-full px-3 py-1 transition ${
                    chartSeries === tab.id
                      ? "bg-[#7B1E3A] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#7B1E3A]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-700">
              {(chartSeries === "both" || chartSeries === "appointments") && (
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-gradient-to-tr from-[#7B1E3A] to-[#F45B69] shadow-xs" />
                  Appointments
                </span>
              )}
              {(chartSeries === "both" || chartSeries === "calls") && (
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-gradient-to-tr from-violet-600 to-amber-500 shadow-xs" />
                  AI Calls
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="relative mt-6 pl-7">
          <div className="pointer-events-none absolute inset-y-0 left-0 top-8 bottom-6 flex flex-col justify-between font-mono text-[10px] text-slate-400">
            <span>{maxBar}</span>
            <span>{Math.round(maxBar / 2)}</span>
            <span>0</span>
          </div>
          <div className="pointer-events-none absolute inset-x-0 left-7 top-8 bottom-6 flex flex-col justify-between">
            {[0, 1, 2].map((line) => (
              <div key={line} className="border-b border-dashed border-rose-200/70" />
            ))}
          </div>

          <div className="relative grid grid-cols-7 gap-1.5 sm:gap-3 items-end h-44 pt-8">
            {data.activity_series.map((pt, idx) => (
              <div
                key={pt.date}
                className="group relative flex flex-col items-center gap-2 h-full justify-end rounded-2xl px-1 transition-colors hover:bg-rose-50/55"
              >
                <div className="opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 rounded-full border border-rose-200 bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#7B1E3A] shadow-md whitespace-nowrap">
                  {pt.appointments}a · {pt.calls}c
                </div>
                <div className="flex items-end gap-1.5 h-28 w-full justify-center border-b border-rose-200/75">
                  {(chartSeries === "both" || chartSeries === "appointments") && (
                    <div
                      title={`${pt.appointments} appointments`}
                      style={{
                        height: `${Math.max(12, (pt.appointments / maxBar) * 100)}%`,
                        animationDelay: `${idx * 65}ms`,
                      }}
                      className="animate-bar-grow w-3.5 sm:w-5 rounded-t-full bg-gradient-to-t from-[#7B1E3A] via-[#B91C4D] to-[#F45B69] shadow-[0_6px_16px_-4px_rgba(185,28,77,0.4)] transition-all duration-200 group-hover:brightness-110"
                    />
                  )}
                  {(chartSeries === "both" || chartSeries === "calls") && (
                    <div
                      title={`${pt.calls} calls`}
                      style={{
                        height: `${Math.max(12, (pt.calls / maxBar) * 100)}%`,
                        animationDelay: `${idx * 65 + 40}ms`,
                      }}
                      className="animate-bar-grow w-3.5 sm:w-5 rounded-t-full bg-gradient-to-t from-violet-600 via-purple-500 to-amber-400 shadow-[0_6px_16px_-4px_rgba(124,58,237,0.35)] transition-all duration-200 group-hover:brightness-110"
                    />
                  )}
                </div>
                <span className="font-mono text-[11px] font-medium text-slate-500 group-hover:text-[#7B1E3A] transition-colors">
                  {pt.date.slice(5)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </GlassPanel>

      {/* Schedule & Activity Feeds */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Today's Interactive Timeline + Upcoming Calendar Tiles */}
        <div className="space-y-5 lg:col-span-7">
          <GlassPanel className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-100/80 pb-3.5">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1E1924]">
                  Today&apos;s Schedule
                </h3>
                <p className="text-xs text-slate-500">
                  {data.todays_schedule.length} appointments booked today
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full border border-rose-100 bg-rose-50/50 p-0.5 text-[11px] font-medium">
                  {(
                    [
                      { id: "ALL", label: "All" },
                      { id: "CONFIRMED", label: "Confirmed" },
                      { id: "PENDING", label: "Pending" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setScheduleFilter(f.id)}
                      className={`rounded-full px-2.5 py-1 transition ${
                        scheduleFilter === f.id
                          ? "bg-[#7B1E3A] text-white shadow-2xs"
                          : "text-slate-600 hover:text-[#7B1E3A]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate("appointments")}
                    className="rounded-full border border-rose-200/80 bg-white px-3 py-1 text-[11px] font-semibold text-[#7B1E3A] hover:bg-rose-50 transition"
                  >
                    View all
                  </button>
                )}
              </div>
            </div>

            {filteredSchedule.length === 0 ? (
              <p className="py-6 text-xs text-slate-500">No appointments match this filter.</p>
            ) : (
              <div className="relative mt-4 pl-5 space-y-2.5 before:absolute before:left-[7px] before:top-3 before:bottom-3 before:w-[2px] before:rounded-full before:bg-gradient-to-b before:from-[#7B1E3A]/40 before:via-rose-200 before:to-transparent">
                {filteredSchedule.map((a, idx) => {
                  const dotTone =
                    a.appointment_status === "CONFIRMED"
                      ? "bg-emerald-500 ring-emerald-100"
                      : a.appointment_status === "PENDING"
                      ? "bg-amber-500 ring-amber-100"
                      : "bg-[#7B1E3A] ring-rose-100";
                  return (
                    <div
                      key={a.appointment_id}
                      style={{ animationDelay: `${idx * 50}ms` }}
                      className="animate-row-cascade group relative flex items-center justify-between gap-3 rounded-2xl border border-rose-100/75 bg-gradient-to-r from-white to-rose-50/30 px-4 py-3 transition-all hover:border-rose-200 hover:bg-white hover:shadow-sm"
                    >
                      <span
                        className={`absolute -left-[21px] top-1/2 -translate-y-1/2 h-3 w-3 rounded-full ring-4 ${dotTone}`}
                      />
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="rounded-xl border border-rose-200/70 bg-rose-50/80 px-2.5 py-1 font-mono text-xs font-semibold text-[#7B1E3A] tabular-nums">
                          {a.start_time}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#1E1924]">
                            {a.patient_name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {a.reason_for_visit || "General consultation"} ·{" "}
                            <span className="font-mono text-[11px] text-slate-400">
                              {a.doctor_id}
                            </span>
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={a.appointment_status} />
                    </div>
                  );
                })}
              </div>
            )}
          </GlassPanel>

          <GlassPanel className="p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-rose-100/80 pb-3.5">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1E1924]">
                  Upcoming Visits
                </h3>
                <p className="text-xs text-slate-500">Scheduled across next few days</p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate("appointments")}
                  className="rounded-full border border-rose-200/80 bg-white px-3 py-1 text-[11px] font-semibold text-[#7B1E3A] hover:bg-rose-50 transition"
                >
                  Open calendar
                </button>
              )}
            </div>

            {data.upcoming_schedule.length === 0 ? (
              <p className="py-6 text-xs text-slate-500">No upcoming appointments.</p>
            ) : (
              <div className="mt-3.5 space-y-2.5">
                {data.upcoming_schedule.map((a, idx) => {
                  const dateObj = new Date(`${a.appointment_date}T00:00:00`);
                  const month = Number.isNaN(dateObj.getTime())
                    ? a.appointment_date.slice(5, 7)
                    : dateObj.toLocaleString("en-US", { month: "short" });
                  const day = a.appointment_date.slice(8, 10);
                  return (
                    <div
                      key={a.appointment_id}
                      style={{ animationDelay: `${idx * 50}ms` }}
                      className="animate-row-cascade flex items-center justify-between gap-3 rounded-2xl border border-amber-100/90 bg-gradient-to-r from-amber-50/45 via-white to-rose-50/25 px-3.5 py-2.5 transition-all hover:border-amber-200 hover:shadow-xs"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-amber-200/80 bg-white text-center shadow-2xs">
                          <span className="text-[9px] font-semibold uppercase tracking-wider text-[#B91C4D]">
                            {month}
                          </span>
                          <span className="font-display text-sm font-bold leading-tight text-[#1E1924]">
                            {day}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#1E1924]">
                            {a.patient_name}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">
                            {a.start_time} – {a.end_time}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-rose-100 bg-white px-3 py-1 text-xs font-medium text-[#7B1E3A] shadow-2xs">
                        {a.doctor_id}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassPanel>
        </div>

        {/* Right Column: Recent Calls + Recent Patients */}
        <div className="space-y-5 lg:col-span-5">
          <GlassPanel className="p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-rose-100/80 pb-3.5">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1E1924]">
                  Recent Calls
                </h3>
                <p className="text-xs text-slate-500">Latest receptionist voice activity</p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate("calls")}
                  className="rounded-full border border-rose-200/80 bg-white px-3 py-1 text-[11px] font-semibold text-[#7B1E3A] hover:bg-rose-50 transition"
                >
                  Call logs
                </button>
              )}
            </div>

            {data.recent_calls.length === 0 ? (
              <p className="py-6 text-xs text-slate-500">No calls recorded yet.</p>
            ) : (
              <div className="mt-3.5 space-y-2.5">
                {data.recent_calls.map((c, idx) => (
                  <div
                    key={c.call_id}
                    style={{ animationDelay: `${idx * 50}ms` }}
                    className="animate-row-cascade flex items-center justify-between gap-3 rounded-2xl border border-violet-100/80 bg-gradient-to-r from-violet-50/40 via-white to-rose-50/25 px-3.5 py-3 transition-all hover:border-violet-200 hover:shadow-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          c.call_direction === "INBOUND"
                            ? "bg-rose-50 text-[#B91C4D] border border-rose-100"
                            : "bg-violet-50 text-violet-700 border border-violet-100"
                        }`}
                      >
                        <PhoneCallIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-xs font-semibold text-[#1E1924]">
                          {c.masked_caller_number}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {c.call_direction === "INBOUND" ? "Inbound" : "Outbound"} ·{" "}
                          <span className="font-mono">{c.duration_seconds ?? 0}s</span>
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={c.call_status} />
                  </div>
                ))}
              </div>
            )}
          </GlassPanel>

          <GlassPanel className="p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-rose-100/80 pb-3.5">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1E1924]">
                  Recent Patients
                </h3>
                <p className="text-xs text-slate-500">Newly registered callers</p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate("patients")}
                  className="rounded-full border border-rose-200/80 bg-white px-3 py-1 text-[11px] font-semibold text-[#7B1E3A] hover:bg-rose-50 transition"
                >
                  Directory
                </button>
              )}
            </div>

            {data.recent_patients.length === 0 ? (
              <p className="py-6 text-xs text-slate-500">No patients registered yet.</p>
            ) : (
              <div className="mt-3.5 space-y-2.5">
                {data.recent_patients.map((p, idx) => (
                  <div
                    key={p.patient_id}
                    style={{ animationDelay: `${idx * 50}ms` }}
                    className="animate-row-cascade flex items-center justify-between gap-3 rounded-2xl border border-emerald-100/80 bg-gradient-to-r from-emerald-50/35 via-white to-teal-50/20 px-3.5 py-2.5 transition-all hover:border-emerald-200 hover:shadow-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1E1924]">
                        {p.patient_name}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {p.masked_phone}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-800">
                      {p.patient_id}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
