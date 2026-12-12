import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEMO_NOTIFICATIONS,
  DEMO_NOTIFICATION_SETTINGS,
} from "../data/demoData";
import {
  fetchClinicNotifications,
  fetchNotificationSettings,
  retryClinicNotification,
  updateNotificationSettings,
} from "../services/notificationApi";
import type {
  ClinicNotificationSettings,
  NotificationRecord,
} from "../types/notification";
import { RefreshIcon, SlidersIcon } from "./ui/Icons";
import {
  AlertBanner,
  SectionHeader,
  StatusBadge,
  ToggleSwitch,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
  selectClass,
} from "./ui/Primitives";

interface PanelProps {
  clinicId?: string;
  apiToken?: string;
  demoMode?: boolean;
}

export function NotificationsPanel(props: PanelProps = {}) {
  const [clinicId, setClinicId] = useState(props.clinicId ?? "clinic-01");
  const [apiToken, setApiToken] = useState(props.apiToken ?? "");
  const demoMode = props.demoMode ?? false;

  useEffect(() => {
    if (props.clinicId !== undefined) setClinicId(props.clinicId);
  }, [props.clinicId]);

  useEffect(() => {
    if (props.apiToken !== undefined) setApiToken(props.apiToken);
  }, [props.apiToken]);

  const [settings, setSettings] = useState<ClinicNotificationSettings | null>(null);
  const [items, setItems] = useState<NotificationRecord[]>([]);
  const [channelFilter, setChannelFilter] = useState<"ALL" | "whatsapp" | "sms" | "mock">("ALL");
  const [showOverride, setShowOverride] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLoad = useCallback(async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    if (demoMode) {
      setSettings(DEMO_NOTIFICATION_SETTINGS);
      setItems(DEMO_NOTIFICATIONS);
      return;
    }
    if (!apiToken.trim()) return;
    setBusy(true);
    try {
      const [cfg, list] = await Promise.all([
        fetchNotificationSettings(clinicId.trim(), apiToken),
        fetchClinicNotifications(clinicId.trim(), apiToken),
      ]);
      setSettings(cfg);
      setItems(list);
      setInfoMessage(`Loaded ${list.length} notification(s).`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to load notifications.");
    } finally {
      setBusy(false);
    }
  }, [clinicId, apiToken, demoMode]);

  useEffect(() => {
    handleLoad();
  }, [handleLoad]);

  const handleSaveSettings = async () => {
    if (!settings) return;
    setErrorMessage(null);
    setInfoMessage(null);
    if (demoMode) {
      setInfoMessage("Notification settings saved (demo preview).");
      return;
    }
    setBusy(true);
    try {
      const updated = await updateNotificationSettings(
        clinicId.trim(),
        {
          confirmations_enabled: settings.confirmations_enabled,
          reminder_24h_enabled: settings.reminder_24h_enabled,
          reminder_2h_enabled: settings.reminder_2h_enabled,
          channel: settings.channel,
          template_language: settings.template_language,
        },
        apiToken
      );
      setSettings(updated);
      setInfoMessage("Notification settings saved.");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to update settings.");
    } finally {
      setBusy(false);
    }
  };

  const handleRetry = async (notificationId: string) => {
    setErrorMessage(null);
    if (demoMode) {
      setItems((prev) =>
        prev.map((item) =>
          item.notification_id === notificationId
            ? { ...item, status: "PENDING", retry_count: item.retry_count + 1, last_error: null }
            : item
        )
      );
      setInfoMessage(`Requeued ${notificationId} for retry (demo preview).`);
      return;
    }
    setBusy(true);
    try {
      const updated = await retryClinicNotification(clinicId.trim(), notificationId, apiToken);
      setItems((prev) =>
        prev.map((item) => (item.notification_id === notificationId ? updated : item))
      );
      setInfoMessage(`Requeued ${notificationId} for retry.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Retry failed.");
    } finally {
      setBusy(false);
    }
  };

  const filteredItems = useMemo(
    () =>
      items.filter((n) =>
        channelFilter === "ALL" ? true : n.channel === channelFilter
      ),
    [items, channelFilter]
  );

  const counts = useMemo(() => {
    const sent = items.filter((n) => n.status === "SENT").length;
    const pending = items.filter(
      (n) => n.status === "PENDING" || n.status === "PROCESSING"
    ).length;
    const failed = items.filter((n) => n.status === "FAILED").length;
    return { sent, pending, failed };
  }, [items]);

  return (
    <div className="space-y-5 text-sm">
      <SectionHeader
        title="Notifications"
        description="Appointment confirmations and patient reminders."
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
              {busy ? "Loading..." : "Refresh"}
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

      {/* Delivery Summary Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/80 to-white p-3.5">
          <p className="text-[11px] font-medium text-slate-500">Delivered</p>
          <p className="mt-1 font-display text-xl font-semibold text-emerald-800 tabular-nums">
            {counts.sent}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50/80 to-white p-3.5">
          <p className="text-[11px] font-medium text-slate-500">Queued</p>
          <p className="mt-1 font-display text-xl font-semibold text-amber-800 tabular-nums">
            {counts.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50/80 to-white p-3.5">
          <p className="text-[11px] font-medium text-slate-500">Failed</p>
          <p className="mt-1 font-display text-xl font-semibold text-rose-800 tabular-nums">
            {counts.failed}
          </p>
        </div>
      </div>

      {settings && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50/35 p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#7B1E3A]">
              Reminder Automation ({settings.timezone})
            </h3>
            <span className="font-mono text-[11px] text-slate-500">
              Max retries: {settings.max_retries}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ToggleSwitch
              checked={settings.confirmations_enabled}
              onChange={(val) => setSettings({ ...settings, confirmations_enabled: val })}
              label="Booking Confirmations"
              description="Instant message after call"
            />
            <ToggleSwitch
              checked={settings.reminder_24h_enabled}
              onChange={(val) => setSettings({ ...settings, reminder_24h_enabled: val })}
              label="24-Hour Reminder"
              description="Day-before visit alert"
            />
            <ToggleSwitch
              checked={settings.reminder_2h_enabled}
              onChange={(val) => setSettings({ ...settings, reminder_2h_enabled: val })}
              label="2-Hour Reminder"
              description="Same-day nudge"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <select
              value={settings.channel}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  channel: e.target.value as ClinicNotificationSettings["channel"],
                })
              }
              className={`${selectClass} sm:w-52`}
            >
              <option value="mock">mock (dev)</option>
              <option value="sms">sms (unconfigured)</option>
              <option value="whatsapp">whatsapp (unconfigured)</option>
            </select>
            <select
              value={settings.template_language}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  template_language: e.target
                    .value as ClinicNotificationSettings["template_language"],
                })
              }
              className={`${selectClass} sm:w-48`}
            >
              <option value="en">English templates</option>
              <option value="ta-en">Tanglish templates</option>
              <option value="ta">Tamil templates</option>
            </select>
            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={busy}
              className={primaryBtnClass}
            >
              Save Automation Settings
            </button>
          </div>
        </div>
      )}

      {items.length > 0 ? (
        <div className="rounded-2xl border border-rose-100 bg-white/90 p-5 space-y-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#1E1924]">
              Delivery Queue ({filteredItems.length})
            </h3>
            <div className="inline-flex rounded-full border border-rose-100 bg-rose-50/50 p-0.5 text-[11px] font-medium">
              {(["ALL", "whatsapp", "sms", "mock"] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setChannelFilter(ch)}
                  className={`rounded-full px-2.5 py-1 transition ${
                    channelFilter === ch
                      ? "bg-[#7B1E3A] text-white shadow-2xs"
                      : "text-slate-600 hover:text-[#7B1E3A]"
                  }`}
                >
                  {ch === "ALL" ? "All" : ch === "whatsapp" ? "WhatsApp" : ch.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2.5">
            {filteredItems.map((n, idx) => {
              const stripe =
                n.status === "SENT"
                  ? "border-l-emerald-500"
                  : n.status === "FAILED"
                  ? "border-l-rose-500"
                  : "border-l-amber-500";
              return (
                <div
                  key={n.notification_id}
                  style={{ animationDelay: `${idx * 40}ms` }}
                  className={`animate-row-cascade rounded-2xl border border-rose-100/80 border-l-4 bg-gradient-to-r from-white to-rose-50/25 p-4 space-y-2 shadow-2xs ${stripe}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#1E1924]">
                        {n.notification_type.replace(/_/g, " ")}
                      </span>
                      <StatusBadge status={n.channel} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-500">
                        retries: {n.retry_count}
                      </span>
                      <StatusBadge status={n.status} />
                    </div>
                  </div>
                  {n.message && (
                    <p className="rounded-xl border border-rose-100/70 bg-white px-3 py-2 text-xs text-slate-700">
                      “{n.message}”
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[11px] text-slate-500">
                      To: {n.recipient} · Scheduled: {n.scheduled_at} · Appt: {n.appointment_id}
                    </p>
                    {n.status === "FAILED" && (
                      <button
                        type="button"
                        onClick={() => handleRetry(n.notification_id)}
                        className={secondaryBtnClass}
                      >
                        <RefreshIcon className="h-3 w-3" />
                        Retry Delivery
                      </button>
                    )}
                  </div>
                  {n.last_error && (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] text-rose-700">
                      Error: {n.last_error}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-rose-200 py-10 text-center text-xs text-slate-500">
          {!apiToken.trim() && !demoMode
            ? "Connect a Session Token or enable Demo Preview to manage reminders."
            : "No notifications queued yet."}
        </div>
      )}

      {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}
      {infoMessage && <AlertBanner variant="success">{infoMessage}</AlertBanner>}
    </div>
  );
}
