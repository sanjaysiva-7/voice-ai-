import { useCallback, useEffect, useState } from "react";
import { DEMO_APPOINTMENTS } from "../data/demoData";
import {
  fetchClinicAppointments,
  updateAppointmentStatus,
} from "../services/dashboardApi";
import type { AppointmentRecord } from "../types/appointment";
import { AppointmentTesterPanel } from "./AppointmentTesterPanel";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "./ui/Icons";
import {
  AlertBanner,
  GlassPanel,
  SectionHeader,
  StatusBadge,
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

export function AppointmentsManager({
  clinicId,
  apiToken,
  demoMode = false,
}: Props) {
  const [items, setItems] = useState<AppointmentRecord[]>([]);
  const [demoList, setDemoList] = useState<AppointmentRecord[]>(DEMO_APPOINTMENTS);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const limit = 15;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [showBookForm, setShowBookForm] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<{
    id: string;
    action: "CONFIRMED" | "CANCELLED";
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (demoMode) {
      setLoading(false);
      setError(null);
      const q = search.trim().toLowerCase();
      const filtered = demoList.filter((a) => {
        if (statusFilter && a.appointment_status !== statusFilter) return false;
        if (dateFilter && a.appointment_date !== dateFilter) return false;
        if (
          q &&
          !a.patient_name.toLowerCase().includes(q) &&
          !a.patient_phone.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
      setTotal(filtered.length);
      setItems(filtered.slice(offset, offset + limit));
      return;
    }

    setLoading(true);
    setError(null);
    fetchClinicAppointments(
      clinicId,
      {
        search: search || undefined,
        status: statusFilter || undefined,
        date: dateFilter || undefined,
        limit,
        offset,
      },
      apiToken
    )
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load appointments.");
      })
      .finally(() => setLoading(false));
  }, [clinicId, apiToken, search, statusFilter, dateFilter, offset, demoMode, demoList]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async () => {
    if (!confirmTarget) return;
    if (demoMode) {
      setDemoList((prev) =>
        prev.map((a) =>
          a.appointment_id === confirmTarget.id
            ? { ...a, appointment_status: confirmTarget.action }
            : a
        )
      );
      setConfirmTarget(null);
      return;
    }
    try {
      await updateAppointmentStatus(
        clinicId,
        confirmTarget.id,
        confirmTarget.action,
        apiToken
      );
      setConfirmTarget(null);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed.");
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Appointments"
        description="View, confirm, or cancel patient visits."
        actions={
          <button
            type="button"
            onClick={() => setShowBookForm((prev) => !prev)}
            className={showBookForm ? secondaryBtnClass : primaryBtnClass}
          >
            {showBookForm ? (
              <>
                <XIcon className="h-3.5 w-3.5" /> Hide Booking Form
              </>
            ) : (
              <>
                <PlusIcon className="h-3.5 w-3.5" /> New Appointment
              </>
            )}
          </button>
        }
      />

      {showBookForm && (
        <GlassPanel className="animate-cinematic-enter p-5 sm:p-6">
          <div className="mb-2 flex items-center justify-between border-b border-rose-100 pb-3">
            <h3 className="font-display text-sm font-semibold text-[#1E1924]">
              New Appointment Booking
            </h3>
            <span className="font-mono text-[11px] font-medium text-[#B91C4D]">
              Live Slot Lookup
            </span>
          </div>
          <AppointmentTesterPanel
            clinicId={clinicId}
            apiToken={apiToken}
            demoMode={demoMode}
            onBooked={(created) => {
              if (demoMode) {
                setDemoList((prev) => [created, ...prev]);
              } else {
                load();
              }
            }}
          />
        </GlassPanel>
      )}

      <GlassPanel className="p-5 space-y-4">
        {/* Quick Status Summary Strip */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50/75 to-white p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Matching Visits</p>
            <p className="mt-1 font-display text-xl font-semibold text-[#7B1E3A] tabular-nums">
              {total}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/75 to-white p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Confirmed</p>
            <p className="mt-1 font-display text-xl font-semibold text-emerald-800 tabular-nums">
              {items.filter((a) => a.appointment_status === "CONFIRMED").length}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50/75 to-white p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Pending</p>
            <p className="mt-1 font-display text-xl font-semibold text-amber-800 tabular-nums">
              {items.filter((a) => a.appointment_status === "PENDING").length}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setOffset(0);
                setSearch(e.target.value);
              }}
              placeholder="Search patient name or phone..."
              className={`${inputClass} pl-10`}
            />
          </div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setOffset(0);
              setDateFilter(e.target.value);
            }}
            className={`${inputClass} sm:col-span-3`}
          />
          <select
            value={statusFilter}
            onChange={(e) => {
              setOffset(0);
              setStatusFilter(e.target.value);
            }}
            className={`${selectClass} sm:col-span-3`}
          >
            <option value="">All statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <button
            type="button"
            disabled={!search && !dateFilter && !statusFilter}
            onClick={() => {
              setOffset(0);
              setSearch("");
              setDateFilter("");
              setStatusFilter("");
            }}
            className={`${secondaryBtnClass} sm:col-span-1 px-2`}
            title="Clear filters"
          >
            Reset
          </button>
        </div>

        {error && <AlertBanner variant="error">{error}</AlertBanner>}

        {loading ? (
          <div className="space-y-2 py-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-12 rounded-xl border border-slate-100 bg-slate-50 animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
            No appointments match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-rose-200/70 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-rose-100 bg-rose-50/50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Doctor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-100/60">
                {items.map((a, idx) => (
                  <tr
                    key={a.appointment_id}
                    style={{ animationDelay: `${idx * 35}ms` }}
                    className="animate-row-cascade transition-colors hover:bg-rose-50/40"
                  >
                    <td className="py-3 px-4 font-mono text-[#7B1E3A] whitespace-nowrap">
                      {a.appointment_date}{" "}
                      <span className="text-slate-600">
                        {a.start_time}–{a.end_time}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-900">{a.patient_name}</span>
                      <span className="block font-mono text-[11px] text-slate-500">
                        {a.patient_phone}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex rounded-full border border-rose-100 bg-rose-50/70 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#7B1E3A]">
                        {a.doctor_id}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={a.appointment_status} />
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      {a.appointment_status !== "CONFIRMED" &&
                        a.appointment_status !== "CANCELLED" && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmTarget({ id: a.appointment_id, action: "CONFIRMED" })
                            }
                            className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-100"
                          >
                            Confirm
                          </button>
                        )}
                      {a.appointment_status !== "CANCELLED" && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmTarget({ id: a.appointment_id, action: "CANCELLED" })
                          }
                          className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-medium text-rose-700 transition hover:bg-rose-100"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="font-mono text-[11px]">
            Showing <span className="font-semibold text-slate-800">{items.length}</span> of{" "}
            <span className="font-semibold text-slate-800">{total}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - limit))}
              className={secondaryBtnClass}
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={offset + limit >= total}
              onClick={() => setOffset(offset + limit)}
              className={secondaryBtnClass}
            >
              Next
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </GlassPanel>

      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-xs">
          <div className="animate-modal-pop surface-card w-full max-w-sm rounded-2xl p-6 shadow-xl">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Confirm Status Update
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Set appointment{" "}
              <span className="rounded bg-rose-50 px-1.5 py-0.5 font-mono text-[#7B1E3A]">
                {confirmTarget.id}
              </span>{" "}
              to <span className="font-semibold text-[#1E1924]">{confirmTarget.action}</span>?
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                className={secondaryBtnClass}
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleStatusChange}
                className={primaryBtnClass}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
