import { useCallback, useEffect, useMemo, useState } from "react";
import { DEMO_CALLS } from "../data/demoData";
import { fetchClinicCalls } from "../services/telephonyApi";
import type { CallHistoryItem } from "../types/telephony";
import { RefreshIcon, SearchIcon, SlidersIcon } from "./ui/Icons";
import {
  AlertBanner,
  SectionHeader,
  StatusBadge,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./ui/Primitives";

interface PanelProps {
  clinicId?: string;
  apiToken?: string;
  demoMode?: boolean;
}

function formatDuration(seconds?: number | null): string {
  const s = seconds ?? 0;
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

export function CallHistoryPanel(props: PanelProps = {}) {
  const [clinicId, setClinicId] = useState(props.clinicId ?? "clinic-01");
  const [apiToken, setApiToken] = useState(props.apiToken ?? "");
  const demoMode = props.demoMode ?? false;

  useEffect(() => {
    if (props.clinicId !== undefined) setClinicId(props.clinicId);
  }, [props.clinicId]);

  useEffect(() => {
    if (props.apiToken !== undefined) setApiToken(props.apiToken);
  }, [props.apiToken]);

  const [calls, setCalls] = useState<CallHistoryItem[]>([]);
  const [directionFilter, setDirectionFilter] = useState<"ALL" | "INBOUND" | "OUTBOUND">("ALL");
  const [query, setQuery] = useState("");
  const [showOverride, setShowOverride] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLoad = useCallback(async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    if (demoMode) {
      setCalls(DEMO_CALLS);
      return;
    }
    if (!apiToken.trim()) return;
    setBusy(true);
    try {
      const list = await fetchClinicCalls(clinicId.trim(), apiToken);
      setCalls(list);
      setInfoMessage(`Synced ${list.length} call record(s).`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to load calls.");
    } finally {
      setBusy(false);
    }
  }, [clinicId, apiToken, demoMode]);

  useEffect(() => {
    handleLoad();
  }, [handleLoad]);

  const filteredCalls = useMemo(() => {
    const q = query.trim().toLowerCase();
    return calls.filter((c) => {
      if (directionFilter !== "ALL" && c.call_direction !== directionFilter) return false;
      if (
        q &&
        !c.masked_caller_number.toLowerCase().includes(q) &&
        !c.call_id.toLowerCase().includes(q) &&
        !c.call_status.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [calls, directionFilter, query]);

  const stats = useMemo(() => {
    const total = calls.length;
    const avgSec =
      total > 0
        ? Math.round(calls.reduce((sum, c) => sum + (c.duration_seconds ?? 0), 0) / total)
        : 0;
    const transferred = calls.filter((c) => c.call_status === "TRANSFERRED").length;
    const failed = calls.filter((c) => c.call_status === "FAILED").length;
    return { total, avgSec, transferred, failed };
  }, [calls]);

  return (
    <div className="space-y-5 text-sm">
      <SectionHeader
        title="Call History"
        description="Inbound and outbound clinic phone calls."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOverride((v) => !v)}
              className={secondaryBtnClass}
            >
              <SlidersIcon className="h-3.5 w-3.5" />
              {showOverride ? "Hide Credentials" : "Override"}
            </button>
            <button
              type="button"
              onClick={handleLoad}
              disabled={busy}
              className={primaryBtnClass}
            >
              <RefreshIcon className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
              {busy ? "Loading..." : "Refresh Logs"}
            </button>
          </div>
        }
      />

      {showOverride && (
        <div className="animate-cinematic-enter grid grid-cols-1 gap-3 rounded-2xl border border-rose-100 bg-rose-50/40 p-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Clinic ID</span>
            <input
              value={clinicId}
              onChange={(e) => setClinicId(e.target.value)}
              className={`${inputClass} mt-1 font-mono`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">API Token Override</span>
            <input
              type="password"
              value={apiToken}
              onChange={(e) => setApiToken(e.target.value)}
              placeholder="X-API-Key"
              className={`${inputClass} mt-1`}
            />
          </label>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Sessions", value: stats.total, tone: "from-rose-50/80 to-white border-rose-100 text-[#7B1E3A]" },
          { label: "Avg Duration", value: formatDuration(stats.avgSec), tone: "from-violet-50/80 to-white border-violet-100 text-violet-900" },
          { label: "Transferred", value: stats.transferred, tone: "from-amber-50/80 to-white border-amber-100 text-amber-900" },
          { label: "Failed / Dropped", value: stats.failed, tone: "from-pink-50/80 to-white border-pink-100 text-rose-800" },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-2xl border bg-gradient-to-br p-3.5 shadow-xs ${item.tone}`}
          >
            <p className="text-[11px] font-medium text-slate-500">{item.label}</p>
            <p className="mt-1 font-display text-xl font-semibold tabular-nums">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-rose-100 bg-rose-50/50 p-1 text-xs font-medium">
          {(["ALL", "INBOUND", "OUTBOUND"] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => setDirectionFilter(dir)}
              className={`rounded-full px-3.5 py-1 transition ${
                directionFilter === dir
                  ? "bg-[#7B1E3A] text-white shadow-xs"
                  : "text-slate-600 hover:text-[#7B1E3A]"
              }`}
            >
              {dir === "ALL" ? "All Calls" : dir}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter caller, ID, or status..."
            className={`${inputClass} pl-10`}
          />
        </div>
      </div>

      {filteredCalls.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-rose-200 py-10 text-center text-xs text-slate-500">
          {!apiToken.trim() && !demoMode
            ? "Connect a Session Token or enable Demo Preview to view call telemetry."
            : "No call records match your filters."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-rose-200/70 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-rose-100 bg-rose-50/50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Call ID</th>
                <th className="py-3 px-4">Direction</th>
                <th className="py-3 px-4">Caller</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Transfer</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Started</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-100/60">
              {filteredCalls.map((c) => (
                <tr key={c.call_id} className="transition-colors hover:bg-rose-50/35">
                  <td className="py-3 px-4 font-mono font-medium text-[#7B1E3A]">
                    {c.call_id}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={c.call_direction} />
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-800">
                    {c.masked_caller_number}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">
                    {formatDuration(c.duration_seconds)}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600">
                    {c.transfer_status}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={c.call_status} />
                    {c.last_error && (
                      <p className="mt-1 max-w-xs text-[11px] text-rose-700">
                        {c.last_error}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {c.started_at}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}
      {infoMessage && <AlertBanner variant="success">{infoMessage}</AlertBanner>}
    </div>
  );
}
