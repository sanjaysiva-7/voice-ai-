import { useCallback, useEffect, useState, type FormEvent } from "react";
import { DEMO_TELEPHONY_STATUS } from "../data/demoData";
import { fetchTelephonyStatus } from "../services/dashboardApi";
import {
  saveTelephonySettings,
  triggerOutboundCall,
} from "../services/telephonyApi";
import type { TelephonyStatusResponse } from "../types/dashboard";
import { PhoneCallIcon, ShieldCheckIcon } from "./ui/Icons";
import {
  AlertBanner,
  GlassPanel,
  SectionHeader,
  StatusBadge,
  ToggleSwitch,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
  selectClass,
} from "./ui/Primitives";

interface Props {
  clinicId: string;
  apiToken: string;
  demoMode?: boolean;
}

export function TelephonySettingsView({
  clinicId,
  apiToken,
  demoMode = false,
}: Props) {
  const [status, setStatus] = useState<TelephonyStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [exoPhone, setExoPhone] = useState("");
  const [transferPhone, setTransferPhone] = useState("");
  const [inboundEnabled, setInboundEnabled] = useState(true);
  const [outboundEnabled, setOutboundEnabled] = useState(false);
  const [saving, setSaving] = useState(false);

  const [toNumber, setToNumber] = useState("");
  const [purpose, setPurpose] = useState<
    "confirmation" | "reminder" | "callback" | "followup"
  >("confirmation");
  const [consentVerified, setConsentVerified] = useState(false);
  const [dndChecked, setDndChecked] = useState(false);
  const [calling, setCalling] = useState(false);

  const loadStatus = useCallback(() => {
    setError(null);
    if (demoMode) {
      setStatus({ ...DEMO_TELEPHONY_STATUS, clinic_id: clinicId });
      setExoPhone(DEMO_TELEPHONY_STATUS.exotel_phone_number ?? "");
      setInboundEnabled(DEMO_TELEPHONY_STATUS.inbound_enabled);
      setOutboundEnabled(DEMO_TELEPHONY_STATUS.outbound_enabled);
      return;
    }
    fetchTelephonyStatus(clinicId, apiToken)
      .then((data) => {
        setStatus(data);
        if (data.exotel_phone_number) setExoPhone(data.exotel_phone_number);
        setInboundEnabled(data.inbound_enabled);
        setOutboundEnabled(data.outbound_enabled);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load status.")
      );
  }, [clinicId, apiToken, demoMode]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (demoMode) {
      setStatus((prev) =>
        prev
          ? {
              ...prev,
              exotel_phone_number: exoPhone.trim(),
              inbound_enabled: inboundEnabled,
              outbound_enabled: outboundEnabled,
              staff_transfer_configured: Boolean(transferPhone.trim()),
            }
          : prev
      );
      setInfo("Telephony settings saved (demo preview).");
      return;
    }
    setSaving(true);
    try {
      await saveTelephonySettings(
        clinicId,
        {
          exotel_phone_number: exoPhone.trim(),
          staff_transfer_number: transferPhone.trim() || null,
          inbound_enabled: inboundEnabled,
          outbound_enabled: outboundEnabled,
        },
        apiToken
      );
      setInfo("Telephony settings saved.");
      loadStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleOutboundCall = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (demoMode) {
      setInfo(
        `Outbound call CALL-${Math.floor(8830 + Math.random() * 100)} simulated to ${toNumber.trim()} (${purpose}).`
      );
      return;
    }
    setCalling(true);
    try {
      const res = await triggerOutboundCall(
        {
          clinic_id: clinicId,
          to_number: toNumber.trim(),
          purpose,
          consent_verified: consentVerified,
          dnd_checked: dndChecked,
        },
        apiToken
      );
      setInfo(`Outbound call ${res.call_id} initiated (status: ${res.call_status}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start outbound call.");
    } finally {
      setCalling(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Telephony"
        description="Exotel numbers and outbound calling settings (keys stay on server)."
      />

      {error && <AlertBanner variant="error">{error}</AlertBanner>}
      {info && <AlertBanner variant="success">{info}</AlertBanner>}

      {status && (
        <GlassPanel className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-rose-100 pb-3">
            <span className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#1E1924]">
              <ShieldCheckIcon className="h-4 w-4 text-[#B91C4D]" />
              Carrier &amp; Webhook Status
            </span>
            <StatusBadge
              status={status.exotel_configured ? "CONFIGURED" : "PENDING"}
              pulse={status.exotel_configured}
            />
          </div>
          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50/70 to-white p-4 shadow-xs">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Exotel Credentials
              </dt>
              <dd className="mt-1.5 text-xs font-semibold text-slate-900">
                {status.exotel_configured ? "Configured" : "Not Configured"}{" "}
                <span className="font-mono text-[#7B1E3A]">
                  ({status.masked_account_sid ?? "N/A"})
                </span>
              </dd>
            </div>
            <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50/60 to-white p-4 shadow-xs">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Region Subdomain
              </dt>
              <dd className="mt-1.5 font-mono text-xs text-slate-800">{status.subdomain}</dd>
            </div>
            <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50/60 to-white p-4 shadow-xs">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                ExoPhone Number
              </dt>
              <dd className="mt-1.5 font-mono text-xs font-medium text-[#7B1E3A]">
                {status.exotel_phone_number ?? "Not assigned"}
              </dd>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/60 to-white p-4 shadow-xs">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Webhook Status
              </dt>
              <dd className="mt-1.5 text-xs font-semibold text-slate-800">
                {status.webhook_configured ? "Configured" : "Pending Public URL"}
              </dd>
            </div>
            <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-xs">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Inbound Calling
              </dt>
              <dd className="mt-1.5">
                <StatusBadge status={status.inbound_enabled ? "ENABLED" : "DISABLED"} />
              </dd>
            </div>
            <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-xs">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Outbound Calling
              </dt>
              <dd className="mt-1.5">
                <StatusBadge status={status.outbound_enabled ? "ENABLED" : "DISABLED"} />
              </dd>
            </div>
            <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-xs">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Staff Transfer Number
              </dt>
              <dd className="mt-1.5 text-xs font-semibold text-slate-800">
                {status.staff_transfer_configured ? "Configured" : "Not configured"}
              </dd>
            </div>
            <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-xs">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Call Recording
              </dt>
              <dd className="mt-1.5 text-xs font-semibold text-slate-800">
                {status.recording_enabled ? "Enabled" : "Disabled (Privacy Default)"}
              </dd>
            </div>
          </dl>
        </GlassPanel>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassPanel className="p-5 sm:p-6">
          <form onSubmit={handleSaveSettings} className="space-y-4 text-sm">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Clinic ExoPhone Settings
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Exotel ExoPhone Number
              </label>
              <input
                required
                value={exoPhone}
                onChange={(e) => setExoPhone(e.target.value)}
                placeholder="04440114625"
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Staff Transfer Number (Optional)
              </label>
              <input
                value={transferPhone}
                onChange={(e) => setTransferPhone(e.target.value)}
                placeholder="+919876543210"
                className={`${inputClass} font-mono`}
              />
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-1">
              <ToggleSwitch
                checked={inboundEnabled}
                onChange={setInboundEnabled}
                label="Inbound Calling"
                description="Answer incoming calls"
              />
              <ToggleSwitch
                checked={outboundEnabled}
                onChange={setOutboundEnabled}
                label="Outbound Calling"
                description="Allow AI callbacks"
              />
            </div>
            <button type="submit" disabled={saving} className={primaryBtnClass}>
              {saving ? "Saving..." : "Save Telephony Settings"}
            </button>
          </form>
        </GlassPanel>

        <GlassPanel className="p-5 sm:p-6">
          <form onSubmit={handleOutboundCall} className="space-y-4 text-sm">
            <h3 className="inline-flex items-center gap-2 font-display text-base font-semibold text-[#1E1924]">
              <PhoneCallIcon className="h-4 w-4 text-[#B91C4D]" />
              Place Consented Outbound Call
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Destination Phone Number
              </label>
              <input
                required
                value={toNumber}
                onChange={(e) => setToNumber(e.target.value)}
                placeholder="+919876543210"
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Purpose</label>
              <select
                value={purpose}
                onChange={(e) =>
                  setPurpose(
                    e.target.value as
                      | "confirmation"
                      | "reminder"
                      | "callback"
                      | "followup"
                  )
                }
                className={selectClass}
              >
                <option value="confirmation">Appointment Confirmation</option>
                <option value="reminder">Appointment Reminder</option>
                <option value="callback">Patient Callback</option>
                <option value="followup">Follow-up</option>
              </select>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-1">
              <ToggleSwitch
                checked={consentVerified}
                onChange={setConsentVerified}
                label="Consent Verified"
                description="Caller opted in"
              />
              <ToggleSwitch
                checked={dndChecked}
                onChange={setDndChecked}
                label="DND Check Passed"
                description="Not on DND list"
              />
            </div>
            <button
              type="submit"
              disabled={calling || !consentVerified || !dndChecked}
              className={secondaryBtnClass}
            >
              <PhoneCallIcon className="h-3.5 w-3.5" />
              {calling ? "Calling..." : "Initiate Outbound Call"}
            </button>
          </form>
        </GlassPanel>
      </div>
    </div>
  );
}
