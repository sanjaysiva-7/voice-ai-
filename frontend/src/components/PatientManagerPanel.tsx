import { useEffect, useState, type FormEvent } from "react";
import {
  DEMO_APPOINTMENTS,
  DEMO_PATIENTS,
  DEMO_PATIENT_PROFILE,
} from "../data/demoData";
import {
  fetchPatientAppointments,
  fetchPatientProfile,
  registerPatient,
  searchPatients,
  updatePatientProfile,
} from "../services/patientApi";
import type { AppointmentRecord } from "../types/appointment";
import type { PatientRecord, PatientSearchResult } from "../types/patient";
import { PlusIcon, SearchIcon, SlidersIcon } from "./ui/Icons";
import {
  AlertBanner,
  AvatarInitials,
  SectionHeader,
  StatusBadge,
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

export function PatientManagerPanel(props: PanelProps = {}) {
  const [clinicId, setClinicId] = useState(props.clinicId ?? "clinic-01");
  const [apiToken, setApiToken] = useState(props.apiToken ?? "");
  const demoMode = props.demoMode ?? false;

  useEffect(() => {
    if (props.clinicId !== undefined) setClinicId(props.clinicId);
  }, [props.clinicId]);

  useEffect(() => {
    if (props.apiToken !== undefined) setApiToken(props.apiToken);
  }, [props.apiToken]);

  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [showRegister, setShowRegister] = useState(false);
  const [showOverride, setShowOverride] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<
    "patient_name" | "phone_number" | "patient_id"
  >("patient_name");
  const [patients, setPatients] = useState<PatientSearchResult[]>([]);

  const [selectedProfile, setSelectedProfile] = useState<PatientRecord | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [upcoming, setUpcoming] = useState<AppointmentRecord[]>([]);
  const [history, setHistory] = useState<AppointmentRecord[]>([]);

  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (demoMode && patients.length === 0) {
      setPatients(DEMO_PATIENTS);
    }
  }, [demoMode, patients.length]);

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    if (regName.trim().length < 2 || regPhone.trim().length < 7) {
      setErrorMessage("Enter a valid patient name and phone number.");
      return;
    }
    if (demoMode) {
      const created: PatientSearchResult = {
        patient_id: `PAT-${Math.floor(4020 + Math.random() * 900)}`,
        clinic_id: clinicId.trim(),
        patient_name: regName.trim(),
        masked_phone: `+91 •••••• ${regPhone.trim().slice(-4)}`,
        patient_status: "ACTIVE",
      };
      setPatients((prev) => [created, ...prev]);
      setInfoMessage(`Registered ${created.patient_name} (${created.patient_id}).`);
      setRegName("");
      setRegPhone("");
      setRegEmail("");
      setShowRegister(false);
      return;
    }
    setBusy(true);
    try {
      const res = await registerPatient(
        clinicId.trim(),
        {
          patient_name: regName.trim(),
          phone_number: regPhone.trim(),
          email: regEmail.trim() || null,
        },
        apiToken
      );
      setInfoMessage(
        `${res.status}: ${res.patient.patient_name} (${res.patient.patient_id})`
      );
      setPatients((prev) => {
        const exists = prev.some((p) => p.patient_id === res.patient.patient_id);
        return exists ? prev : [res.patient, ...prev];
      });
      setShowRegister(false);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSearch = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    if (demoMode) {
      const q = searchQuery.trim().toLowerCase();
      const filtered = q
        ? DEMO_PATIENTS.filter(
            (p) =>
              p.patient_name.toLowerCase().includes(q) ||
              p.patient_id.toLowerCase().includes(q) ||
              p.masked_phone.toLowerCase().includes(q)
          )
        : DEMO_PATIENTS;
      setPatients(filtered);
      setInfoMessage(`Found ${filtered.length} patient(s).`);
      return;
    }
    setBusy(true);
    try {
      const queryObj = searchQuery.trim() ? { [searchType]: searchQuery.trim() } : {};
      const list = await searchPatients(clinicId.trim(), queryObj, apiToken);
      setPatients(list);
      setInfoMessage(`Found ${list.length} patient(s).`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Search failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSelectPatient = async (patientId: string) => {
    setErrorMessage(null);
    if (demoMode) {
      const found = patients.find((p) => p.patient_id === patientId);
      const prof: PatientRecord = {
        ...DEMO_PATIENT_PROFILE,
        patient_id: patientId,
        patient_name: found?.patient_name ?? DEMO_PATIENT_PROFILE.patient_name,
      };
      setSelectedProfile(prof);
      setEditName(prof.patient_name);
      setEditEmail(prof.email ?? "");
      setUpcoming(DEMO_APPOINTMENTS.slice(0, 2));
      setHistory(DEMO_APPOINTMENTS.slice(2, 4));
      return;
    }
    setBusy(true);
    try {
      const [prof, upRes, histRes] = await Promise.all([
        fetchPatientProfile(clinicId.trim(), patientId, apiToken, true),
        fetchPatientAppointments(clinicId.trim(), patientId, "upcoming", apiToken, true),
        fetchPatientAppointments(clinicId.trim(), patientId, "history", apiToken, true),
      ]);
      setSelectedProfile(prof);
      setEditName(prof.patient_name);
      setEditEmail(prof.email ?? "");
      setUpcoming(upRes.appointments);
      setHistory(histRes.appointments);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to load patient.");
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!selectedProfile) return;
    setErrorMessage(null);
    setInfoMessage(null);
    if (demoMode) {
      const updated = {
        ...selectedProfile,
        patient_name: editName.trim() || selectedProfile.patient_name,
        email: editEmail.trim() || null,
      };
      setSelectedProfile(updated);
      setInfoMessage(`Updated demo profile for ${updated.patient_id}.`);
      return;
    }
    setBusy(true);
    try {
      const updated = await updatePatientProfile(
        clinicId.trim(),
        selectedProfile.patient_id,
        {
          patient_name: editName.trim() || null,
          email: editEmail.trim() || null,
        },
        apiToken,
        true
      );
      setSelectedProfile(updated);
      setInfoMessage(`Updated profile for ${updated.patient_id}.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-sm">
      <SectionHeader
        title="Patients"
        description="Search patient records or register a new caller."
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
              onClick={() => setShowRegister((v) => !v)}
              className={primaryBtnClass}
            >
              <PlusIcon className="h-3.5 w-3.5" />
              {showRegister ? "Close Form" : "Register Patient"}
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

      {showRegister && (
        <form
          onSubmit={handleRegister}
          className="animate-cinematic-enter rounded-2xl border border-rose-100 bg-rose-50/40 p-5 space-y-3"
        >
          <h3 className="text-xs font-semibold text-[#7B1E3A]">New Patient Registration</h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="Patient Name *"
              className={inputClass}
            />
            <input
              value={regPhone}
              onChange={(e) => setRegPhone(e.target.value)}
              placeholder="Phone (+91...) *"
              className={`${inputClass} font-mono`}
            />
            <input
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              placeholder="Email (optional)"
              className={inputClass}
            />
          </div>
          <button type="submit" disabled={busy} className={primaryBtnClass}>
            Register / Check Existing
          </button>
        </form>
      )}

      <div className={`grid grid-cols-1 gap-5 ${selectedProfile ? "lg:grid-cols-12" : ""}`}>
        <div
          className={`rounded-2xl border border-rose-100 bg-rose-50/30 p-4 space-y-3 ${
            selectedProfile ? "lg:col-span-7" : ""
          }`}
        >
          <h3 className="text-xs font-semibold text-slate-700">Directory Search</h3>
          <div className="flex flex-wrap gap-2.5">
            <select
              value={searchType}
              onChange={(e) =>
                setSearchType(
                  e.target.value as "patient_name" | "phone_number" | "patient_id"
                )
              }
              className={`${selectClass} sm:w-36`}
            >
              <option value="patient_name">Name</option>
              <option value="phone_number">Phone</option>
              <option value="patient_id">Patient ID</option>
            </select>
            <div className="relative flex-1 min-w-[180px]">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, phone, or ID..."
                className={`${inputClass} pl-10`}
              />
            </div>
            <button
              type="button"
              onClick={handleSearch}
              disabled={busy}
              className={secondaryBtnClass}
            >
              Search
            </button>
          </div>

          {patients.length > 0 ? (
            <ul className="divide-y divide-rose-100/80 border-t border-rose-100 pt-2">
              {patients.map((p, idx) => {
                const isSelected = selectedProfile?.patient_id === p.patient_id;
                return (
                  <li
                    key={p.patient_id}
                    style={{ animationDelay: `${idx * 40}ms` }}
                    className={`animate-row-cascade flex flex-wrap items-center justify-between gap-2 py-2.5 px-3 -mx-1 rounded-xl text-xs transition ${
                      isSelected ? "bg-white shadow-xs ring-1 ring-rose-200" : "hover:bg-white/80"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-semibold text-[#1E1924]">{p.patient_name}</span>
                      <span className="rounded-full border border-rose-200 bg-rose-50/70 px-2 py-0.5 font-mono text-[11px] text-[#7B1E3A]">
                        {p.patient_id}
                      </span>
                      <span className="font-mono text-slate-500">{p.masked_phone}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectPatient(p.patient_id)}
                      className={secondaryBtnClass}
                    >
                      View Profile
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-6 text-center text-xs text-slate-500">
              Click Search to list patients for <span className="font-mono">{clinicId}</span>.
            </p>
          )}
        </div>

        {selectedProfile && (
          <div className="animate-cinematic-enter lg:col-span-5 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/60 via-white to-amber-50/35 p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <AvatarInitials name={selectedProfile.patient_name} index={0} />
                <div>
                  <span className="font-editorial text-base font-semibold text-[#1E1924]">
                    {selectedProfile.patient_name}
                  </span>
                  <p className="font-mono text-[11px] text-[#7B1E3A]">
                    {selectedProfile.patient_id} · {selectedProfile.phone_number}
                  </p>
                </div>
              </div>
              <StatusBadge status={selectedProfile.patient_status} />
            </div>

            <div className="space-y-2.5">
              <label className="block">
                <span className="text-[11px] font-medium text-slate-500">Full Name</span>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={`${inputClass} mt-1`}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium text-slate-500">Email</span>
                <input
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="Email"
                  className={`${inputClass} mt-1`}
                />
              </label>
            </div>

            <button
              type="button"
              onClick={handleUpdateProfile}
              disabled={busy}
              className={`${primaryBtnClass} w-full`}
            >
              Save Profile Changes
            </button>

            <div className="grid grid-cols-1 gap-3 border-t border-rose-200/60 pt-3 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <h4 className="text-[11px] font-semibold text-[#9F1239]">
                  Upcoming ({upcoming.length})
                </h4>
                {upcoming.map((a) => (
                  <p key={a.appointment_id} className="mt-1 font-mono text-slate-700">
                    {a.appointment_date} {a.start_time} ({a.appointment_id})
                  </p>
                ))}
              </div>
              <div>
                <h4 className="text-[11px] font-semibold text-slate-600">
                  History ({history.length})
                </h4>
                {history.map((a) => (
                  <p key={a.appointment_id} className="mt-1 font-mono text-slate-500">
                    {a.appointment_date} {a.start_time} [{a.appointment_status}]
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}
      {infoMessage && <AlertBanner variant="success">{infoMessage}</AlertBanner>}
    </div>
  );
}
