import { useEffect, useMemo, useState, type ComponentType, type SVGProps } from "react";
import { AppointmentsManager } from "./components/AppointmentsManager";
import { CallHistoryPanel } from "./components/CallHistoryPanel";
import { ClinicConfigPanel } from "./components/ClinicConfigPanel";
import { DashboardOverview } from "./components/DashboardOverview";
import { NotificationsPanel } from "./components/NotificationsPanel";
import { PatientManagerPanel } from "./components/PatientManagerPanel";
import { ReceptionistSettingsView } from "./components/ReceptionistSettingsView";
import { TelephonySettingsView } from "./components/TelephonySettingsView";
import {
  BellIcon,
  BuildingIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  EyeOffIcon,
  HeartPulseIcon,
  HomeIcon,
  KeyIcon,
  MenuIcon,
  PhoneCallIcon,
  PlayIcon,
  RadioIcon,
  SearchIcon,
  SparklesIcon,
  StethoscopeIcon,
  UsersIcon,
  XIcon,
} from "./components/ui/Icons";
import { VoiceWaveform } from "./components/ui/Primitives";
import { fetchAuthMe } from "./services/dashboardApi";
import type { AuthMeResponse } from "./types/dashboard";

type NavSection =
  | "overview"
  | "appointments"
  | "patients"
  | "clinic"
  | "receptionist"
  | "calls"
  | "notifications"
  | "telephony";

interface NavItem {
  id: NavSection;
  label: string;
  group: "Practice" | "Voice & Channels";
  shortcut: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  hasBadge?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "overview",
    label: "Overview",
    group: "Practice",
    shortcut: "1",
    icon: HomeIcon,
  },
  {
    id: "appointments",
    label: "Appointments",
    group: "Practice",
    shortcut: "2",
    icon: CalendarIcon,
  },
  {
    id: "patients",
    label: "Patients",
    group: "Practice",
    shortcut: "3",
    icon: UsersIcon,
  },
  {
    id: "clinic",
    label: "Doctors & Clinic",
    group: "Practice",
    shortcut: "4",
    icon: StethoscopeIcon,
  },
  {
    id: "receptionist",
    label: "AI Receptionist",
    group: "Voice & Channels",
    shortcut: "5",
    icon: SparklesIcon,
  },
  {
    id: "calls",
    label: "Calls",
    group: "Voice & Channels",
    shortcut: "6",
    icon: PhoneCallIcon,
  },
  {
    id: "notifications",
    label: "Notifications",
    group: "Voice & Channels",
    shortcut: "7",
    icon: BellIcon,
    hasBadge: true,
  },
  {
    id: "telephony",
    label: "Telephony",
    group: "Voice & Channels",
    shortcut: "8",
    icon: RadioIcon,
  },
];

const NAV_GROUPS: ("Practice" | "Voice & Channels")[] = [
  "Practice",
  "Voice & Channels",
];

export function App() {
  const [section, setSection] = useState<NavSection>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuFilter, setMenuFilter] = useState("");
  const [clinicId, setClinicId] = useState(
    () => sessionStorage.getItem("clinic_id") ?? "clinic-01"
  );
  const [apiToken, setApiToken] = useState(
    () => sessionStorage.getItem("session_token") ?? ""
  );
  const [demoMode, setDemoMode] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [authInfo, setAuthInfo] = useState<AuthMeResponse | null>(null);

  useEffect(() => {
    sessionStorage.setItem("clinic_id", clinicId);
  }, [clinicId]);

  useEffect(() => {
    sessionStorage.setItem("session_token", apiToken);
  }, [apiToken]);

  useEffect(() => {
    if (!apiToken.trim()) {
      setAuthInfo(null);
      return;
    }
    fetchAuthMe(apiToken)
      .then((res) => {
        setAuthInfo(res);
        setDemoMode(false);
      })
      .catch(() => setAuthInfo(null));
  }, [apiToken]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      const matched = NAV_ITEMS.find((item) => item.shortcut === e.key);
      if (matched) {
        e.preventDefault();
        setSection(matched.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredItems = useMemo(() => {
    const q = menuFilter.trim().toLowerCase();
    if (!q) return NAV_ITEMS;
    return NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [menuFilter]);

  const activeNav = NAV_ITEMS.find((n) => n.id === section) ?? NAV_ITEMS[0];
  const ActiveNavIcon = activeNav.icon;

  return (
    <div className="relative min-h-screen bg-[#FDF8F8] text-[#1E1924] flex flex-col md:flex-row overflow-x-hidden">
      {/* Warm Blush & Pastel Ambient Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-prism absolute -top-40 -left-24 h-[520px] w-[560px] rounded-full bg-rose-200/35 blur-[120px]" />
        <div className="animate-prism-reverse absolute -top-24 right-0 h-[460px] w-[520px] rounded-full bg-amber-100/45 blur-[120px]" />
        <div className="animate-prism absolute -bottom-32 left-1/4 h-[420px] w-[540px] rounded-full bg-pink-200/35 blur-[120px]" />
        <div className="animate-prism-reverse absolute -bottom-36 right-0 h-[440px] w-[500px] rounded-full bg-violet-200/35 blur-[120px]" />
      </div>

      {/* Mobile Header */}
      <header className="relative z-20 flex items-center justify-between border-b border-rose-100 bg-white/85 px-4 py-3 backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F45B69] to-[#E11D48] text-white shadow-sm shadow-rose-500/25">
            <HeartPulseIcon className="h-5 w-5" />
          </div>
          <div>
            <span className="font-editorial text-base font-semibold tracking-[-0.01em] text-[#1E1924]">
              Clinic <span className="text-[#E11D48] italic">AI</span>
            </span>
            <span className="block text-[10px] font-medium text-slate-500">
              {activeNav.label}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-medium text-[#3B1322] shadow-xs"
        >
          {mobileMenuOpen ? (
            <>
              <XIcon className="h-3.5 w-3.5" /> Close
            </>
          ) : (
            <>
              <MenuIcon className="h-3.5 w-3.5" /> Menu
            </>
          )}
        </button>
      </header>

      {/* Enhanced Light Frosted Glass Menu Bar */}
      <aside
        className={`${
          mobileMenuOpen ? "block" : "hidden"
        } md:flex md:flex-col relative z-30 md:sticky md:top-0 md:h-screen border-b md:border-b-0 md:border-r border-rose-100/90 bg-gradient-to-b from-white/88 via-[#FFF9FA]/85 to-[#FDF3F5]/88 backdrop-blur-2xl shadow-[4px_0_32px_-16px_rgba(123,30,58,0.1)] ${
          sidebarCollapsed ? "md:w-[78px]" : "md:w-[258px]"
        } shrink-0 transition-all duration-300 ease-out`}
      >
        {/* Brand Header */}
        <div className="hidden md:flex items-center justify-between px-4 pt-5 pb-3">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7B1E3A] via-[#B91C4D] to-[#F45B69] text-white shadow-lg shadow-rose-500/25">
                <HeartPulseIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="block truncate font-editorial text-[18px] font-semibold tracking-[-0.01em] text-[#1E1924]">
                  Clinic <span className="text-[#E11D48] italic">AI</span>
                </span>
                <span className="block truncate text-[11px] font-medium text-slate-400">
                  Receptionist Desk
                </span>
              </div>
            </div>
          ) : (
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7B1E3A] via-[#B91C4D] to-[#F45B69] text-white shadow-lg shadow-rose-500/25">
              <HeartPulseIcon className="h-5 w-5" />
            </div>
          )}

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="rounded-full border border-rose-100 bg-white p-1.5 text-slate-400 shadow-xs transition hover:border-rose-300 hover:bg-rose-50 hover:text-[#7B1E3A]"
              title="Collapse menu"
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="hidden md:flex justify-center pb-2">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              className="rounded-full border border-rose-100 bg-white p-1.5 text-slate-400 shadow-xs transition hover:border-rose-300 hover:bg-rose-50 hover:text-[#7B1E3A]"
              title="Expand menu"
            >
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Quick Menu Filter */}
        {!sidebarCollapsed && (
          <div className="px-3.5 pb-2">
            <div className="relative flex items-center">
              <SearchIcon className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                value={menuFilter}
                onChange={(e) => setMenuFilter(e.target.value)}
                placeholder="Quick jump..."
                className="h-9 w-full rounded-full border border-rose-100/90 bg-white/90 pl-8.5 pr-8 text-xs text-[#1E1924] placeholder:text-slate-400 shadow-2xs transition focus:border-[#E11D48] focus:outline-none focus:ring-2 focus:ring-rose-500/10"
              />
              {menuFilter ? (
                <button
                  type="button"
                  onClick={() => setMenuFilter("")}
                  className="absolute right-2.5 text-slate-400 hover:text-[#7B1E3A]"
                  aria-label="Clear filter"
                >
                  <XIcon className="h-3 w-3" />
                </button>
              ) : (
                <span className="pointer-events-none absolute right-2.5 rounded-md border border-rose-100 bg-rose-50/70 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
                  Alt+1..8
                </span>
              )}
            </div>
          </div>
        )}

        {/* Enhanced Sculpted Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-4 overflow-y-auto overflow-x-visible">
          {NAV_GROUPS.map((groupName, gIdx) => {
            const groupItems = filteredItems.filter((item) => item.group === groupName);
            if (groupItems.length === 0) return null;
            return (
              <div key={groupName} className="space-y-1">
                {!sidebarCollapsed ? (
                  <div className="flex items-center justify-between px-3 pb-1">
                    <p className="text-[11px] font-semibold tracking-wide text-slate-400">
                      {groupName}
                    </p>
                    <span className="h-px flex-1 ml-2.5 bg-gradient-to-r from-rose-100 to-transparent" />
                  </div>
                ) : (
                  gIdx > 0 && <div className="mx-3 my-2 border-t border-rose-100" />
                )}

                {groupItems.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`group relative flex items-center transition-all duration-200 ${
                        sidebarCollapsed
                          ? "mx-auto h-11 w-11 justify-center rounded-2xl"
                          : "w-full gap-2.5 rounded-2xl px-2.5 py-2 text-left"
                      } ${
                        active
                          ? "bg-white text-[#5B1630] font-semibold ring-1 ring-rose-200/90 shadow-[0_10px_24px_-10px_rgba(123,30,58,0.28)]"
                          : "text-slate-600 font-medium hover:bg-white/85 hover:text-[#1E1924] hover:shadow-xs"
                      }`}
                    >
                      {active && !sidebarCollapsed && (
                        <span className="absolute left-0 top-2.5 bottom-2.5 w-[3.5px] rounded-r-full bg-gradient-to-b from-[#7B1E3A] to-[#F45B69]" />
                      )}

                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${
                          active
                            ? "bg-gradient-to-br from-[#7B1E3A] via-[#B91C4D] to-[#F45B69] text-white shadow-sm shadow-rose-500/30"
                            : "bg-rose-50/80 text-[#881337] group-hover:bg-rose-100 group-hover:scale-105"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>

                      {!sidebarCollapsed ? (
                        <div className="flex flex-1 items-center justify-between min-w-0">
                          <span className="truncate text-[13px]">{item.label}</span>
                          <div className="flex items-center gap-1.5">
                            {item.hasBadge && !active && (
                              <span className="relative flex h-2 w-2">
                                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E11D48]" />
                              </span>
                            )}
                            {active ? (
                              <ChevronRightIcon className="h-3.5 w-3.5 text-[#E11D48]" />
                            ) : (
                              <span className="opacity-0 group-hover:opacity-100 transition-opacity font-mono text-[10px] text-slate-400">
                                {item.shortcut}
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="pointer-events-none absolute left-full ml-3 z-50 whitespace-nowrap rounded-full border border-rose-100 bg-white px-3 py-1 text-xs font-semibold text-[#1E1924] opacity-0 shadow-lg transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0.5">
                          {item.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}

          {!sidebarCollapsed && filteredItems.length === 0 && (
            <p className="px-3 py-4 text-center text-xs text-slate-400">
              No menu items match &ldquo;{menuFilter}&rdquo;
            </p>
          )}
        </nav>

        {/* Gradient-Framed Bottom Voice Receptionist Card */}
        {!sidebarCollapsed && (
          <div className="hidden md:block p-3.5 pt-2">
            <div className="rounded-2xl bg-gradient-to-br from-rose-200/80 via-white to-amber-200/70 p-[1px] shadow-[0_12px_28px_-14px_rgba(123,30,58,0.22)]">
              <div className="rounded-[15px] bg-white/95 p-3.5 backdrop-blur-md">
                <div className="mb-2 flex items-center justify-between">
                  <VoiceWaveform bars={5} active={demoMode || Boolean(authInfo)} />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      demoMode
                        ? "bg-rose-100 text-[#7B1E3A]"
                        : authInfo
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {demoMode ? "Demo On" : authInfo ? "Live" : "Standby"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-xs font-semibold text-[#1E1924]">
                      Voice Receptionist
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {demoMode
                        ? "Sample data active"
                        : authInfo
                        ? "Backend synced"
                        : "Try interactive demo"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDemoMode((v) => !v)}
                    title={demoMode ? "Exit Demo Preview" : "Launch Demo Preview"}
                    className="btn-smooth flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7B1E3A] to-[#E11D48] text-white shadow-md shadow-rose-500/25 hover:brightness-110"
                  >
                    {demoMode ? (
                      <XIcon className="h-3 w-3" />
                    ) : (
                      <PlayIcon className="h-3 w-3 translate-x-[0.5px]" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Clean Top Bar */}
        <div className="sticky top-0 z-20 border-b border-rose-100/80 bg-[#FDF8F8]/85 px-4 sm:px-6 py-3 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="inline-flex h-9 items-center gap-2 rounded-full border border-rose-100 bg-white/90 px-3.5 font-semibold text-[#1E1924] shadow-2xs">
              <ActiveNavIcon className="h-3.5 w-3.5 text-[#E11D48]" />
              {activeNav.label}
            </span>
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rose-100/80 bg-white/70 px-3 font-mono text-[11px] font-medium text-slate-600">
              <BuildingIcon className="h-3 w-3 text-slate-400" />
              {clinicId}
            </span>
          </div>

          <div className="relative flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setDemoMode((v) => !v)}
              className={`btn-smooth inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-semibold transition ${
                demoMode
                  ? "bg-gradient-to-r from-[#F45B69] to-[#E11D48] text-white shadow-sm shadow-rose-500/25"
                  : "border border-rose-200 bg-white/95 text-[#3B1322] shadow-2xs hover:border-rose-300 hover:bg-rose-50"
              }`}
            >
              <PlayIcon className="h-3 w-3" />
              {demoMode ? "Exit Sample" : "Sample Data"}
            </button>

            <button
              type="button"
              onClick={() => setConnectOpen((v) => !v)}
              className={`btn-smooth inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[11px] font-semibold transition ${
                authInfo
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800 shadow-2xs"
                  : "border border-rose-200 bg-white/95 text-[#7B1E3A] shadow-2xs hover:bg-rose-50"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  authInfo ? "bg-emerald-500" : "bg-[#E11D48]"
                }`}
              />
              {authInfo ? `${authInfo.user_id} (${authInfo.role})` : "Connect Clinic"}
            </button>

            {connectOpen && (
              <div className="animate-modal-pop absolute right-0 top-11 z-40 w-80 rounded-2xl border border-rose-200/80 bg-white p-4 shadow-xl">
                <div className="flex items-center justify-between pb-2.5 border-b border-rose-100">
                  <span className="font-display text-xs font-semibold text-[#1E1924]">
                    Clinic API Connection
                  </span>
                  <button
                    type="button"
                    onClick={() => setConnectOpen(false)}
                    className="text-slate-400 hover:text-[#7B1E3A]"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-3 space-y-3">
                  <label className="block">
                    <span className="text-[11px] font-medium text-slate-500">Clinic ID</span>
                    <div className="mt-1 flex items-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50/30 px-3 h-9">
                      <BuildingIcon className="h-3.5 w-3.5 text-[#E11D48]" />
                      <input
                        value={clinicId}
                        onChange={(e) => setClinicId(e.target.value)}
                        className="w-full bg-transparent font-mono text-xs font-medium text-[#1E1924] focus:outline-none"
                      />
                    </div>
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-medium text-slate-500">
                      Session Token
                    </span>
                    <div className="mt-1 flex items-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50/30 px-3 h-9">
                      <KeyIcon className="h-3.5 w-3.5 text-[#B91C4D]" />
                      <input
                        type={showToken ? "text" : "password"}
                        value={apiToken}
                        onChange={(e) => setApiToken(e.target.value)}
                        placeholder="Bearer or X-API-Key"
                        className="w-full bg-transparent text-xs text-[#1E1924] placeholder:text-slate-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowToken((v) => !v)}
                        className="text-slate-400 hover:text-[#7B1E3A]"
                        aria-label={showToken ? "Hide token" : "Show token"}
                      >
                        {showToken ? (
                          <EyeOffIcon className="h-3.5 w-3.5" />
                        ) : (
                          <EyeIcon className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Viewport */}
        <main className="relative flex-1 p-4 sm:p-6 lg:p-7 max-w-7xl w-full mx-auto">
          <div
            key={`bar-${section}`}
            className="animate-route-progress pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-gradient-to-r from-[#7B1E3A] via-[#F45B69] to-amber-300"
          />
          <div key={section} className="animate-cinematic-enter">
            {section === "overview" && (
              <DashboardOverview
                clinicId={clinicId}
                apiToken={apiToken}
                demoMode={demoMode}
                onEnableDemo={() => setDemoMode(true)}
                onNavigate={(target) => setSection(target)}
              />
            )}
            {section === "appointments" && (
              <AppointmentsManager
                clinicId={clinicId}
                apiToken={apiToken}
                demoMode={demoMode}
              />
            )}
            {section === "patients" && (
              <div className="surface-card rounded-3xl p-5 sm:p-6">
                <PatientManagerPanel
                  clinicId={clinicId}
                  apiToken={apiToken}
                  demoMode={demoMode}
                />
              </div>
            )}
            {section === "clinic" && (
              <div className="surface-card rounded-3xl p-5 sm:p-6">
                <ClinicConfigPanel
                  clinicId={clinicId}
                  apiToken={apiToken}
                  demoMode={demoMode}
                />
              </div>
            )}
            {section === "receptionist" && (
              <ReceptionistSettingsView
                clinicId={clinicId}
                apiToken={apiToken}
                demoMode={demoMode}
              />
            )}
            {section === "calls" && (
              <div className="surface-card rounded-3xl p-5 sm:p-6">
                <CallHistoryPanel
                  clinicId={clinicId}
                  apiToken={apiToken}
                  demoMode={demoMode}
                />
              </div>
            )}
            {section === "notifications" && (
              <div className="surface-card rounded-3xl p-5 sm:p-6">
                <NotificationsPanel
                  clinicId={clinicId}
                  apiToken={apiToken}
                  demoMode={demoMode}
                />
              </div>
            )}
            {section === "telephony" && (
              <TelephonySettingsView
                clinicId={clinicId}
                apiToken={apiToken}
                demoMode={demoMode}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
