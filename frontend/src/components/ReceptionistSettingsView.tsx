import { useEffect, useState, type FormEvent } from "react";
import { DEMO_CLINIC_CONFIG } from "../data/demoData";
import { fetchClinicConfig, saveClinicConfig } from "../services/clinicApi";
import type { ClinicConfig, SupportedLanguage } from "../types/clinic";
import { ShieldCheckIcon } from "./ui/Icons";
import {
  AlertBanner,
  GlassPanel,
  SectionHeader,
  VoiceWaveform,
  inputClass,
  primaryBtnClass,
} from "./ui/Primitives";

interface Props {
  clinicId: string;
  apiToken: string;
  demoMode?: boolean;
}

export function ReceptionistSettingsView({
  clinicId,
  apiToken,
  demoMode = false,
}: Props) {
  const [config, setConfig] = useState<ClinicConfig | null>(null);
  const [receptionistName, setReceptionistName] = useState("");
  const [greetingStyle, setGreetingStyle] = useState("");
  const [toneTraits, setToneTraits] = useState("");
  const [languages, setLanguages] = useState<SupportedLanguage[]>(["ta", "ta-en", "en"]);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setError(null);
    setStatus(null);
    if (demoMode) {
      setConfig(DEMO_CLINIC_CONFIG);
      setReceptionistName(DEMO_CLINIC_CONFIG.personality.receptionist_name ?? "");
      setGreetingStyle(DEMO_CLINIC_CONFIG.personality.greeting_style ?? "");
      setToneTraits(DEMO_CLINIC_CONFIG.personality.tone_traits.join(", "));
      setLanguages(DEMO_CLINIC_CONFIG.personality.supported_languages);
      return;
    }
    if (!apiToken.trim()) {
      setConfig(null);
      return;
    }
    fetchClinicConfig(clinicId, apiToken)
      .then((data) => {
        setConfig(data);
        setReceptionistName(data.personality.receptionist_name ?? "");
        setGreetingStyle(data.personality.greeting_style ?? "");
        setToneTraits(data.personality.tone_traits.join(", "));
        setLanguages(data.personality.supported_languages);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load clinic config.");
      });
  }, [clinicId, apiToken, demoMode]);

  const toggleLanguage = (lang: SupportedLanguage) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setError(null);
    setStatus(null);
    if (languages.length === 0) {
      setError("Select at least one supported language.");
      return;
    }
    if (demoMode) {
      setStatus("AI Receptionist personality saved (demo preview).");
      return;
    }
    setBusy(true);
    try {
      const updated = await saveClinicConfig(
        {
          ...config,
          personality: {
            ...config.personality,
            receptionist_name: receptionistName.trim() || null,
            greeting_style: greetingStyle.trim() || null,
            tone_traits: toneTraits
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
            supported_languages: languages,
          },
        },
        apiToken
      );
      setConfig(updated);
      setStatus("AI Receptionist personality saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setBusy(false);
    }
  };

  const activeDisplayName = receptionistName.trim() || "Ananya";
  const parsedTraits = toneTraits
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="AI Receptionist"
        description="Set the receptionist name, greeting message, and languages."
        actions={
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-gradient-to-r from-rose-50 to-pink-50 px-3.5 py-1.5 text-xs text-rose-800 shadow-xs">
            <VoiceWaveform bars={4} active />
            <span className="text-[11px] font-semibold">
              {activeDisplayName} Active
            </span>
          </div>
        }
      />

      <AlertBanner variant="info">
        <span className="inline-flex items-center gap-2">
          <ShieldCheckIcon className="h-4 w-4 shrink-0 text-[#B91C4D]" />
          Healthcare safety boundaries (no diagnosis, no prescriptions, emergency escalation) are
          enforced by the backend and cannot be disabled from the dashboard.
        </span>
      </AlertBanner>

      {error && <AlertBanner variant="error">{error}</AlertBanner>}
      {status && <AlertBanner variant="success">{status}</AlertBanner>}

      {!config && !error && !demoMode && (
        <GlassPanel className="p-8 text-center text-xs text-slate-500">
          Connect a Session Token or enable Demo Preview to configure the AI Receptionist persona.
        </GlassPanel>
      )}

      {config && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <GlassPanel className="p-5 sm:p-6 lg:col-span-7">
            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Receptionist Display Name
                  </span>
                  <input
                    value={receptionistName}
                    onChange={(e) => setReceptionistName(e.target.value)}
                    placeholder="e.g., Ananya"
                    className={`${inputClass} mt-1`}
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Speaking Style / Tone Traits
                  </span>
                  <input
                    value={toneTraits}
                    onChange={(e) => setToneTraits(e.target.value)}
                    className={`${inputClass} mt-1`}
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">Custom Greeting Style</span>
                <input
                  value={greetingStyle}
                  onChange={(e) => setGreetingStyle(e.target.value)}
                  placeholder="Optional clinic-specific greeting"
                  className={`${inputClass} mt-1`}
                />
              </label>

              <div>
                <span className="text-xs font-medium text-slate-600">Supported Languages</span>
                <div className="mt-2 flex flex-wrap gap-3 text-xs">
                  {(["ta", "ta-en", "en"] as SupportedLanguage[]).map((lang) => {
                    const active = languages.includes(lang);
                    return (
                      <label
                        key={lang}
                        className={`cursor-pointer inline-flex items-center gap-2 rounded-full border px-3.5 py-2 transition ${
                          active
                            ? "border-rose-300 bg-rose-50 text-[#7B1E3A]"
                            : "border-rose-100 bg-white text-slate-600 hover:border-rose-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() => toggleLanguage(lang)}
                          className="accent-[#7B1E3A]"
                        />
                        {lang === "ta"
                          ? "Tamil (ta)"
                          : lang === "ta-en"
                          ? "Tanglish (ta-en)"
                          : "English (en)"}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" disabled={busy} className={primaryBtnClass}>
                  {busy ? "Saving..." : "Save Receptionist Settings"}
                </button>
              </div>
            </form>
          </GlassPanel>

          {/* Live Persona Preview Card */}
          <div className="lg:col-span-5 hero-velvet-gradient relative overflow-hidden rounded-3xl p-6 text-white shadow-[0_20px_50px_-18px_rgba(123,30,58,0.45)]">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-rose-400/20 blur-2xl" />
            <div className="relative space-y-4">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-rose-100">
                  Live Call Greeting Preview
                </span>
                <VoiceWaveform bars={5} active light />
              </div>

              <div>
                <h3 className="font-editorial text-2xl font-semibold">
                  {activeDisplayName}
                </h3>
                <p className="text-xs text-rose-100/80">
                  {config.name} · {languages.join(", ") || "No language selected"}
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/95 p-4 text-xs leading-relaxed text-[#1E1924] shadow-lg">
                <p className="text-[11px] font-semibold text-[#B91C4D]">
                  Opening Script
                </p>
                <p className="mt-1 text-slate-800">
                  “
                  {greetingStyle.trim() ||
                    `Vanakkam! Thank you for calling ${config.name}. This is ${activeDisplayName} speaking—how may I assist you today?`}
                  ”
                </p>
              </div>

              {parsedTraits.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {parsedTraits.map((trait) => (
                    <span
                      key={trait}
                      className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] text-rose-50"
                    >
                      {trait}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
