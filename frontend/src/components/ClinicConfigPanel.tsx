import { useEffect, useState, type FormEvent } from "react";
import { DEMO_CLINIC_CONFIG } from "../data/demoData";
import { fetchClinicConfig, saveClinicConfig } from "../services/clinicApi";
import type { ClinicConfig, SupportedLanguage } from "../types/clinic";
import { RefreshIcon, SlidersIcon } from "./ui/Icons";
import {
  AlertBanner,
  SectionHeader,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./ui/Primitives";

const CLINIC_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

interface PanelProps {
  clinicId?: string;
  apiToken?: string;
  demoMode?: boolean;
}

export function ClinicConfigPanel(props: PanelProps = {}) {
  const [apiToken, setApiToken] = useState(props.apiToken ?? "");
  const [clinicId, setClinicId] = useState(props.clinicId ?? "clinic-01");
  const demoMode = props.demoMode ?? false;

  useEffect(() => {
    if (props.clinicId !== undefined) setClinicId(props.clinicId);
  }, [props.clinicId]);

  useEffect(() => {
    if (props.apiToken !== undefined) setApiToken(props.apiToken);
  }, [props.apiToken]);

  const [showOverride, setShowOverride] = useState(false);
  const [name, setName] = useState("");
  const [clinicType, setClinicType] = useState("Multi-speciality Clinic");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [openingHoursText, setOpeningHoursText] = useState("09:00 AM - 08:00 PM");
  const [serviceName, setServiceName] = useState("");
  const [serviceSpeciality, setServiceSpeciality] = useState("");
  const [serviceFee, setServiceFee] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [doctorSpeciality, setDoctorSpeciality] = useState("");
  const [receptionistName, setReceptionistName] = useState("");
  const [toneTraits, setToneTraits] = useState("friendly, professional, polite, calm");
  const [languages, setLanguages] = useState<SupportedLanguage[]>(["ta", "ta-en", "en"]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const applyConfig = (data: ClinicConfig) => {
    setName(data.name);
    setClinicType(data.clinic_type);
    setAddress(data.address ?? "");
    setCity(data.city ?? "");
    setPhone(data.contact_phone ?? "");
    setReceptionistName(data.personality.receptionist_name ?? "");
    setToneTraits(data.personality.tone_traits.join(", "));
    setLanguages(data.personality.supported_languages);
    if (data.services[0]) {
      setServiceName(data.services[0].name);
      setServiceSpeciality(data.services[0].speciality);
      setServiceFee(data.services[0].consultation_fee ?? "");
    }
    if (data.doctors[0]) {
      setDoctorName(data.doctors[0].name);
      setDoctorSpeciality(data.doctors[0].speciality);
    }
  };

  useEffect(() => {
    if (demoMode && !name) {
      applyConfig(DEMO_CLINIC_CONFIG);
    }
  }, [demoMode, name]);

  const toggleLanguage = (lang: SupportedLanguage) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((item) => item !== lang) : [...prev, lang]
    );
  };

  const handleLoad = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (!CLINIC_ID_PATTERN.test(clinicId.trim())) {
      setErrorMessage("Clinic ID must be 1-64 alphanumeric, '-' or '_' characters.");
      return;
    }
    if (demoMode) {
      applyConfig(DEMO_CLINIC_CONFIG);
      setStatusMessage(`Loaded sample configuration for '${clinicId.trim()}'.`);
      return;
    }
    setBusy(true);
    try {
      const data = await fetchClinicConfig(clinicId.trim(), apiToken);
      applyConfig(data);
      setStatusMessage(`Loaded configuration for '${data.clinic_id}'.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to load clinic.");
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const trimmedId = clinicId.trim();
    if (!CLINIC_ID_PATTERN.test(trimmedId)) {
      setErrorMessage("Clinic ID must be 1-64 alphanumeric, '-' or '_' characters.");
      return;
    }
    if (!name.trim()) {
      setErrorMessage("Clinic name is required.");
      return;
    }
    if (languages.length === 0) {
      setErrorMessage("Select at least one supported language.");
      return;
    }

    if (demoMode) {
      setStatusMessage(`Saved sample configuration for '${trimmedId}' (${name.trim()}).`);
      return;
    }

    const [openTime, closeTime] = openingHoursText.split("-").map((s) => s.trim());

    const payload: ClinicConfig = {
      clinic_id: trimmedId,
      name: name.trim(),
      description: `${clinicType.trim()} configured for AI receptionist testing.`,
      clinic_type: clinicType.trim() || "Multi-speciality Clinic",
      address: address.trim() || null,
      city: city.trim() || null,
      contact_phone: phone.trim() || null,
      operating_hours: openTime
        ? [
            {
              day: "monday",
              is_open: true,
              open_time: openTime,
              close_time: closeTime || null,
            },
          ]
        : [],
      weekly_holidays: [],
      special_holidays: [],
      services: serviceName.trim()
        ? [
            {
              name: serviceName.trim(),
              description: "",
              speciality: serviceSpeciality.trim() || "General",
              consultation_fee: serviceFee.trim() || null,
              is_offered: true,
            },
          ]
        : [],
      doctors: doctorName.trim()
        ? [
            {
              doctor_id: "doc-1",
              name: doctorName.trim(),
              speciality: doctorSpeciality.trim() || "General Medicine",
              languages_spoken: languages,
              consultation_fee: serviceFee.trim() || null,
            },
          ]
        : [],
      personality: {
        receptionist_name: receptionistName.trim() || null,
        tone_traits: toneTraits
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        supported_languages: languages,
        ask_one_question_at_a_time: true,
        avoid_repetitive_greetings: true,
      },
    };

    setBusy(true);
    try {
      const saved = await saveClinicConfig(payload, apiToken);
      setStatusMessage(`Saved configuration for '${saved.clinic_id}' (${saved.name}).`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save clinic.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 text-sm">
      <SectionHeader
        title="Doctors & Clinic"
        description="Update clinic hours, consultation fees, and doctor details."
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
              className={secondaryBtnClass}
            >
              <RefreshIcon className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
              Load Clinic
            </button>
          </div>
        }
      />

      {showOverride && (
        <div className="animate-cinematic-enter grid grid-cols-1 gap-3 rounded-2xl border border-rose-100 bg-rose-50/40 p-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Clinic ID *</span>
            <input
              value={clinicId}
              onChange={(e) => setClinicId(e.target.value)}
              className={`${inputClass} mt-1 font-mono`}
              placeholder="clinic-01"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">API Token Override</span>
            <input
              type="password"
              value={apiToken}
              onChange={(e) => setApiToken(e.target.value)}
              className={`${inputClass} mt-1`}
              placeholder="X-API-Key"
            />
          </label>
        </div>
      )}

      {/* Section 1: Facility Identity */}
      <div className="rounded-2xl border border-rose-100 bg-rose-50/30 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7B1E3A] text-[11px] font-bold text-white">
            1
          </span>
          <h3 className="text-xs font-semibold text-[#7B1E3A]">Facility Profile &amp; Hours</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Clinic Name *</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`${inputClass} mt-1`}
              placeholder="Enter clinic name"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Speciality / Type</span>
            <input
              value={clinicType}
              onChange={(e) => setClinicType(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block sm:col-span-2">
            <span className="text-xs font-medium text-slate-600">Address</span>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">City</span>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Contact Phone</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`${inputClass} mt-1 font-mono`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">
              Opening Hours (Monday sample)
            </span>
            <input
              value={openingHoursText}
              onChange={(e) => setOpeningHoursText(e.target.value)}
              className={`${inputClass} mt-1 font-mono`}
            />
          </label>
        </div>
      </div>

      {/* Section 2: Doctors & Services */}
      <div className="rounded-2xl border border-rose-100 bg-rose-50/30 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B91C4D] text-[11px] font-bold text-white">
            2
          </span>
          <h3 className="text-xs font-semibold text-[#7B1E3A]">Services &amp; Lead Doctor</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Service Name</span>
            <input
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Service Speciality</span>
            <input
              value={serviceSpeciality}
              onChange={(e) => setServiceSpeciality(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Consultation Fee</span>
            <input
              value={serviceFee}
              onChange={(e) => setServiceFee(e.target.value)}
              className={`${inputClass} mt-1 font-mono`}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Doctor Name (info only)</span>
            <input
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Doctor Speciality</span>
            <input
              value={doctorSpeciality}
              onChange={(e) => setDoctorSpeciality(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
        </div>
      </div>

      {/* Section 3: Voice Persona */}
      <div className="rounded-2xl border border-rose-100 bg-rose-50/30 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E11D48] text-[11px] font-bold text-white">
            3
          </span>
          <h3 className="text-xs font-semibold text-[#7B1E3A]">Receptionist Persona</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Receptionist Name</span>
            <input
              value={receptionistName}
              onChange={(e) => setReceptionistName(e.target.value)}
              className={`${inputClass} mt-1`}
              placeholder="Optional per-clinic name"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Personality Traits</span>
            <input
              value={toneTraits}
              onChange={(e) => setToneTraits(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
        </div>

        <div>
          <span className="text-xs font-medium text-slate-600">Supported Languages *</span>
          <div className="mt-2 flex flex-wrap gap-2.5">
            {(["ta", "ta-en", "en"] as SupportedLanguage[]).map((lang) => {
              const active = languages.includes(lang);
              return (
                <label
                  key={lang}
                  className={`cursor-pointer inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-mono transition ${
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
                  {lang}
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}
      {statusMessage && <AlertBanner variant="success">{statusMessage}</AlertBanner>}

      <div className="flex flex-wrap gap-3 pt-1">
        <button type="submit" disabled={busy} className={primaryBtnClass}>
          {busy ? "Saving..." : "Save Clinic Config"}
        </button>
      </div>
    </form>
  );
}
