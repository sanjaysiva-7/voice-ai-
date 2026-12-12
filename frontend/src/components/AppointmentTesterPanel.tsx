import { useEffect, useState, type FormEvent } from "react";
import { DEMO_DOCTORS, DEMO_SLOTS } from "../data/demoData";
import {
  createAppointment,
  fetchClinicDoctors,
  fetchDoctorAvailability,
} from "../services/appointmentApi";
import type {
  AppointmentRecord,
  AvailabilitySlot,
} from "../types/appointment";
import type { ClinicDoctorItem } from "../types/clinic";
import { CheckIcon, ClockIcon, SlidersIcon } from "./ui/Icons";
import {
  AlertBanner,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
  selectClass,
} from "./ui/Primitives";

interface TesterProps {
  clinicId?: string;
  apiToken?: string;
  demoMode?: boolean;
  onBooked?: (record: AppointmentRecord) => void;
}

export function AppointmentTesterPanel(props: TesterProps = {}) {
  const [apiToken, setApiToken] = useState(props.apiToken ?? "");
  const [clinicId, setClinicId] = useState(props.clinicId ?? "clinic-01");
  const demoMode = props.demoMode ?? false;

  useEffect(() => {
    if (props.clinicId !== undefined) setClinicId(props.clinicId);
  }, [props.clinicId]);

  useEffect(() => {
    if (props.apiToken !== undefined) setApiToken(props.apiToken);
  }, [props.apiToken]);

  const [speciality, setSpeciality] = useState("");
  const [showOverride, setShowOverride] = useState(false);
  const [doctors, setDoctors] = useState<ClinicDoctorItem[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [reason, setReason] = useState("");
  const [confirmation, setConfirmation] = useState<AppointmentRecord | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLoadDoctors = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    if (demoMode) {
      const list = speciality.trim()
        ? DEMO_DOCTORS.filter((d) =>
            d.speciality.toLowerCase().includes(speciality.trim().toLowerCase())
          )
        : DEMO_DOCTORS;
      setDoctors(list);
      setSelectedDoctorId(list[0]?.doctor_id ?? "");
      setInfoMessage(`Found ${list.length} doctor(s) in sample clinic.`);
      return;
    }

    setBusy(true);
    try {
      const list = await fetchClinicDoctors(clinicId.trim(), speciality, apiToken);
      setDoctors(list);
      if (list[0]) {
        setSelectedDoctorId(list[0].doctor_id);
        setInfoMessage(`Found ${list.length} doctor(s).`);
      } else {
        setSelectedDoctorId("");
        setSlots([]);
        setInfoMessage("No matching doctors found for this clinic.");
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to load doctors.");
    } finally {
      setBusy(false);
    }
  };

  const handleCheckAvailability = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    setConfirmation(null);
    if (!selectedDoctorId) {
      setErrorMessage("Select a doctor first.");
      return;
    }
    if (demoMode) {
      setSlots(DEMO_SLOTS);
      setSelectedSlot(DEMO_SLOTS[0]?.start_time ?? "");
      setInfoMessage(`${DEMO_SLOTS.length} slot(s) available (Asia/Kolkata).`);
      return;
    }

    setBusy(true);
    try {
      const res = await fetchDoctorAvailability(
        clinicId.trim(),
        selectedDoctorId,
        date,
        apiToken
      );
      setSlots(res.available_slots);
      setSelectedSlot(res.available_slots[0]?.start_time ?? "");
      if (res.message) {
        setInfoMessage(res.message);
      } else {
        setInfoMessage(
          `${res.available_slots.length} slot(s) available for ${res.doctor_name} (${res.timezone}).`
        );
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to check availability.");
    } finally {
      setBusy(false);
    }
  };

  const handleBook = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setConfirmation(null);

    if (!selectedDoctorId || !selectedSlot) {
      setErrorMessage("Select a doctor and an available time slot.");
      return;
    }
    if (patientName.trim().length < 2) {
      setErrorMessage("Enter a valid patient name.");
      return;
    }
    if (patientPhone.trim().length < 7) {
      setErrorMessage("Enter a valid patient phone number.");
      return;
    }

    if (demoMode) {
      const matched = slots.find((s) => s.start_time === selectedSlot);
      const booked: AppointmentRecord = {
        appointment_id: `APT-${Math.floor(1000 + Math.random() * 9000)}`,
        clinic_id: clinicId.trim(),
        doctor_id: selectedDoctorId,
        patient_name: patientName.trim(),
        patient_phone: patientPhone.trim(),
        appointment_date: date,
        start_time: selectedSlot,
        end_time: matched?.end_time ?? selectedSlot,
        appointment_status: "CONFIRMED",
        reason_for_visit: reason.trim() || null,
        timezone: "Asia/Kolkata",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setConfirmation(booked);
      setSlots((prev) => prev.filter((s) => s.start_time !== selectedSlot));
      setSelectedSlot("");
      props.onBooked?.(booked);
      return;
    }

    setBusy(true);
    try {
      const booked = await createAppointment(
        clinicId.trim(),
        {
          doctor_id: selectedDoctorId,
          patient_name: patientName.trim(),
          patient_phone: patientPhone.trim(),
          appointment_date: date,
          start_time: selectedSlot,
          reason_for_visit: reason.trim() || null,
        },
        apiToken
      );
      setConfirmation(booked);
      setSlots((prev) => prev.filter((s) => s.start_time !== selectedSlot));
      setSelectedSlot("");
      props.onBooked?.(booked);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleBook} className="mt-4 space-y-4 text-sm">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block flex-1 min-w-[180px]">
          <span className="text-xs font-medium text-slate-600">Speciality Filter</span>
          <input
            value={speciality}
            onChange={(e) => setSpeciality(e.target.value)}
            placeholder="Optional (e.g. Cardiology)"
            className={`${inputClass} mt-1`}
          />
        </label>
        <button
          type="button"
          onClick={() => setShowOverride((v) => !v)}
          className={secondaryBtnClass}
        >
          <SlidersIcon className="h-3.5 w-3.5" />
          {showOverride ? "Hide Credentials" : "Override"}
        </button>
      </div>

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

      <div className="rounded-2xl border border-rose-100 bg-rose-50/30 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#7B1E3A] text-[10px] font-bold text-white">
            1
          </span>
          <span className="text-xs font-semibold text-[#1E1924]">
            Choose Doctor &amp; Consultation Date
          </span>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <button
            type="button"
            onClick={handleLoadDoctors}
            disabled={busy}
            className={secondaryBtnClass}
          >
            Load Doctors
          </button>

          <label className="block flex-1 min-w-[180px]">
            <span className="text-xs font-medium text-slate-600">Doctor</span>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className={`${selectClass} mt-1`}
            >
              <option value="">-- Select doctor --</option>
              {doctors.map((d) => (
                <option key={d.doctor_id} value={d.doctor_id}>
                  {d.name} ({d.speciality})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600">Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>

          <button
            type="button"
            onClick={handleCheckAvailability}
            disabled={busy || !selectedDoctorId}
            className={secondaryBtnClass}
          >
            <ClockIcon className="h-3.5 w-3.5" />
            Check Slots
          </button>
        </div>
      </div>

      {slots.length > 0 && (
        <div className="animate-cinematic-enter rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B91C4D] text-[10px] font-bold text-white">
              2
            </span>
            <span className="text-xs font-semibold text-[#1E1924]">
              Pick an Available Time Slot
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {slots.map((slot) => (
              <button
                key={slot.start_time}
                type="button"
                onClick={() => setSelectedSlot(slot.start_time)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition-all ${
                  selectedSlot === slot.start_time
                    ? "border-[#7B1E3A] bg-gradient-to-r from-[#7B1E3A] to-[#E11D48] text-white shadow-sm"
                    : "border-rose-200/80 bg-white text-[#3B1322] hover:border-rose-300 hover:bg-rose-50"
                }`}
              >
                {slot.start_time}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-rose-100 bg-rose-50/30 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E11D48] text-[10px] font-bold text-white">
            3
          </span>
          <span className="text-xs font-semibold text-[#1E1924]">Patient Details</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Patient Name *</span>
            <input
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Patient Phone *</span>
            <input
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              placeholder="+91 9876543210"
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Reason (optional)</span>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>
        </div>
      </div>

      {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}
      {infoMessage && <AlertBanner variant="info">{infoMessage}</AlertBanner>}
      {confirmation && (
        <AlertBanner variant="success">
          <div className="flex items-start gap-2">
            <CheckIcon className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-900">
                Confirmed: <span className="font-mono">{confirmation.appointment_id}</span>
              </p>
              <p className="mt-0.5 text-emerald-800">
                {confirmation.patient_name} — {confirmation.appointment_date} at{" "}
                {confirmation.start_time}–{confirmation.end_time} ({confirmation.timezone})
              </p>
            </div>
          </div>
        </AlertBanner>
      )}

      <button
        type="submit"
        disabled={busy || !selectedSlot}
        className={primaryBtnClass}
      >
        {busy ? "Booking..." : "Book Appointment"}
      </button>
    </form>
  );
}
