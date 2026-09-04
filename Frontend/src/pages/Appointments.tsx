import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  CalendarDays,
  Pencil,
  Trash2,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import Modal, { Field } from "../components/Modal";
import { useHMS } from "../context/HMSContext";

import type {
  Appointment,
  Patient,
  Doctor,
} from "../types";

type AppointmentStatus =
  | "Active"
  | "Cancelled";

type AppointmentForm = {
  Patient: number | "";
  Doctor: number | "";
  Status: boolean;
};

const STATUS_OPTIONS: AppointmentStatus[] = [
  "Active",
  "Cancelled",
];

const blankForm: AppointmentForm = {
  Patient: "",
  Doctor: "",
  Status: true,
};

export default function Appointments() {
  const {
    appointments,
    patients,
    doctors,
    addAppointment,
    updateAppointment,
    deleteAppointment,
  } = useHMS();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<"All Status" | AppointmentStatus>(
      "All Status"
    );

  const [open, setOpen] = useState(false);
  const [editing, setEditing] =
    useState<Appointment | null>(null);

  const [form, setForm] =
    useState<AppointmentForm>(blankForm);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] =
    useState<number | null>(null);

  /*
   * =========================
   * NORMALIZED IDS
   * =========================
   *
   * This protects the page if your existing
   * types/index.ts currently uses `Number`
   * instead of primitive `number`.
   *
   * React expects primitive string/number values
   * for option keys and values.
   */

  const getId = (value: unknown): number => {
    const id = Number(value);

    return Number.isFinite(id) ? id : 0;
  };

  /*
   * =========================
   * PATIENT / DOCTOR NAMES
   * =========================
   */

  const getPatientName = (
    patientId: unknown
  ): string => {
    const id = getId(patientId);

    const patient = patients.find(
      (item: Patient) =>
        getId(item.id) === id
    );

    if (!patient) {
      return `Patient #${id}`;
    }

    /*
     * Your patient backend uses:
     *
     * name
     *
     * Some older frontend types may still contain
     * Patient_Name, so this keeps the UI defensive.
     */

    const patientRecord =
      patient as Patient & {
        Patient_Name?: string;
        name?: string;
      };

    return (
      patientRecord.name?.trim() ||
      patientRecord.Patient_Name?.trim() ||
      `Patient #${id}`
    );
  };

  const getDoctorName = (
    doctorId: unknown
  ): string => {
    const id = getId(doctorId);

    const doctor = doctors.find(
      (item: Doctor) =>
        getId(item.id) === id
    );

    if (!doctor) {
      return `Doctor #${id}`;
    }

    const doctorRecord =
      doctor as Doctor & {
        Doctor_Name?: string;
        name?: string;
      };

    return (
      doctorRecord.Doctor_Name?.trim() ||
      doctorRecord.name?.trim() ||
      `Doctor #${id}`
    );
  };

  /*
   * =========================
   * DATE FORMATTER
   * =========================
   */

  const formatDate = (
    value: unknown
  ): string => {
    if (!value) {
      return "—";
    }

    const date = new Date(String(value));

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return date.toLocaleString("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  /*
   * =========================
   * FILTERED APPOINTMENTS
   * =========================
   */

  const filteredAppointments = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    return appointments.filter(
      (appointment) => {
        const patientName =
          getPatientName(
            appointment.Patient
          );

        const doctorName =
          getDoctorName(
            appointment.Doctor
          );

        const searchableText = [
          patientName,
          doctorName,
          formatDate(appointment.Date),
        ]
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          !query ||
          searchableText.includes(query);

        const matchesStatus =
          statusFilter === "All Status" ||
          (statusFilter === "Active" &&
            appointment.Status === true) ||
          (statusFilter === "Cancelled" &&
            appointment.Status === false);

        return (
          matchesSearch &&
          matchesStatus
        );
      }
    );
  }, [
    appointments,
    doctors,
    patients,
    search,
    statusFilter,
  ]);

  /*
   * =========================
   * MODAL HANDLERS
   * =========================
   */

  const openAddModal = () => {
    setEditing(null);

    setForm({
      ...blankForm,
    });

    setOpen(true);
  };

  const openEditModal = (
    appointment: Appointment
  ) => {
    setEditing(appointment);

    setForm({
      Patient: getId(
        appointment.Patient
      ),
      Doctor: getId(
        appointment.Doctor
      ),
      Status:
        Boolean(appointment.Status),
    });

    setOpen(true);
  };

  const closeModal = () => {
    if (saving) {
      return;
    }

    setOpen(false);
    setEditing(null);

    setForm({
      ...blankForm,
    });
  };

  /*
   * =========================
   * SAVE APPOINTMENT
   * =========================
   */

  const save = async () => {
    if (
      form.Patient === "" ||
      form.Doctor === ""
    ) {
      alert(
        "Patient and Doctor are required."
      );

      return;
    }

    const patientId = Number(form.Patient);
    const doctorId = Number(form.Doctor);

    if (
      !Number.isInteger(patientId) ||
      patientId <= 0
    ) {
      alert("Please select a valid patient.");

      return;
    }

    if (
      !Number.isInteger(doctorId) ||
      doctorId <= 0
    ) {
      alert("Please select a valid doctor.");

      return;
    }

    const payload = {
      Patient: patientId,
      Doctor: doctorId,
      Status: form.Status,
    };

    try {
      setSaving(true);

      if (editing) {
        await updateAppointment(
          getId(editing.id),
          payload
        );
      } else {
        await addAppointment(payload);
      }

      closeModal();
    } catch (error) {
      console.error(
        "Appointment save failed:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to save appointment."
      );
    } finally {
      setSaving(false);
    }
  };

  /*
   * =========================
   * DELETE APPOINTMENT
   * =========================
   */

  const remove = async (
    appointment: Appointment
  ) => {
    const appointmentId = getId(
      appointment.id
    );

    const patientName =
      getPatientName(
        appointment.Patient
      );

    const confirmed = window.confirm(
      `Delete the appointment for ${patientName}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(appointmentId);

      await deleteAppointment(
        appointmentId
      );
    } catch (error) {
      console.error(
        "Appointment delete failed:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to delete appointment."
      );
    } finally {
      setDeletingId(null);
    }
  };

  /*
   * =========================
   * RENDER
   * =========================
   */

  return (
    <div>
      <PageHeader
        title="Appointments"
        subtitle="Manage patient appointments and their status."
        action={
          <button
            type="button"
            className="primary"
            onClick={openAddModal}
          >
            <Plus size={17} />
            Add Appointment
          </button>
        }
      />

      {/* =========================
          TOOLBAR
         ========================= */}

      <div className="toolbar standalone">
        <div className="inline-search">
          <Search size={17} />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
            placeholder="Search patients, doctors..."
            aria-label="Search appointments"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value as
                | "All Status"
                | AppointmentStatus
            )
          }
          aria-label="Filter appointments by status"
        >
          <option value="All Status">
            All Status
          </option>

          {STATUS_OPTIONS.map(
            (option) => (
              <option
                key={option}
                value={option}
              >
                {option}
              </option>
            )
          )}
        </select>
      </div>

      {/* =========================
          APPOINTMENT TABLE
         ========================= */}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredAppointments.map(
              (appointment) => {
                const appointmentId =
                  getId(
                    appointment.id
                  );

                const patientName =
                  getPatientName(
                    appointment.Patient
                  );

                const doctorName =
                  getDoctorName(
                    appointment.Doctor
                  );

                const isDeleting =
                  deletingId ===
                  appointmentId;

                return (
                  <tr
                    key={appointmentId}
                  >
                    {/* Patient */}
                    <td>
                      <div className="cell-main">
                        <div className="cell-icon">
                          <CalendarDays
                            size={17}
                          />
                        </div>

                        <div>
                          <strong>
                            {patientName}
                          </strong>

                          <small>
                            Appointment
                          </small>
                        </div>
                      </div>
                    </td>

                    {/* Doctor */}
                    <td>
                      <span>
                        {doctorName}
                      </span>
                    </td>

                    {/* Date */}
                    <td>
                      {formatDate(
                        appointment.Date
                      )}
                    </td>

                    {/* Status */}
                    <td>
                      <span
                        className={
                          appointment.Status
                            ? "status-badge success"
                            : "status-badge danger"
                        }
                      >
                        {appointment.Status
                          ? "Active"
                          : "Cancelled"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      <div className="card-actions">
                        <button
                          type="button"
                          onClick={() =>
                            openEditModal(
                              appointment
                            )
                          }
                          disabled={
                            saving ||
                            isDeleting
                          }
                          title="Edit appointment"
                          aria-label={`Edit appointment for ${patientName}`}
                        >
                          <Pencil
                            size={15}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            remove(
                              appointment
                            )
                          }
                          disabled={
                            saving ||
                            isDeleting
                          }
                          title="Delete appointment"
                          aria-label={`Delete appointment for ${patientName}`}
                        >
                          <Trash2
                            size={15}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }
            )}

            {/* Empty state */}
            {filteredAppointments.length ===
              0 && (
              <tr>
                <td
                  colSpan={5}
                  style={{
                    textAlign: "center",
                    padding: "48px 20px",
                  }}
                >
                  <div className="empty-state">
                    <CalendarDays
                      size={28}
                    />

                    <p>
                      No appointments found.
                    </p>

                    <small>
                      Try changing your search
                      or status filter.
                    </small>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* =========================
          ADD / EDIT MODAL
         ========================= */}

      <Modal
        open={open}
        title={
          editing
            ? "Edit Appointment"
            : "Add Appointment"
        }
        onClose={closeModal}
        footer={
          <>
            <button
              type="button"
              className="secondary"
              onClick={closeModal}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="button"
              className="primary"
              onClick={save}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editing
                ? "Update Appointment"
                : "Add Appointment"}
            </button>
          </>
        }
      >
        <div className="form-grid">
          {/* Patient */}
          <Field label="Patient">
            <select
              value={
                form.Patient === ""
                  ? ""
                  : String(
                      Number(form.Patient)
                    )
              }
              onChange={(event) => {
                const value =
                  event.target.value;

                setForm((current) => ({
                  ...current,
                  Patient:
                    value === ""
                      ? ""
                      : Number(value),
                }));
              }}
              disabled={saving}
            >
              <option value="">
                Select Patient
              </option>

              {patients.map(
                (patient: Patient) => {
                  /*
                   * IMPORTANT:
                   *
                   * Convert the possibly boxed
                   * Number ID into primitive number.
                   *
                   * This fixes:
                   *
                   * Type 'Number' is not assignable
                   * to type 'Key'
                   */

                  const patientId =
                    getId(patient.id);

                  const patientName =
                    getPatientName(
                      patientId
                    );

                  return (
                    <option
                      key={patientId}
                      value={patientId}
                    >
                      {patientName}
                    </option>
                  );
                }
              )}
            </select>
          </Field>

          {/* Doctor */}
          <Field label="Doctor">
            <select
              value={
                form.Doctor === ""
                  ? ""
                  : String(
                      Number(form.Doctor)
                    )
              }
              onChange={(event) => {
                const value =
                  event.target.value;

                setForm((current) => ({
                  ...current,
                  Doctor:
                    value === ""
                      ? ""
                      : Number(value),
                }));
              }}
              disabled={saving}
            >
              <option value="">
                Select Doctor
              </option>

              {doctors.map(
                (doctor: Doctor) => {
                  const doctorId =
                    getId(doctor.id);

                  const doctorName =
                    getDoctorName(
                      doctorId
                    );

                  return (
                    <option
                      key={doctorId}
                      value={doctorId}
                    >
                      {doctorName}
                    </option>
                  );
                }
              )}
            </select>
          </Field>

          {/* Status */}
          <Field label="Status">
            <select
              value={
                form.Status
                  ? "true"
                  : "false"
              }
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  Status:
                    event.target.value ===
                    "true",
                }))
              }
              disabled={saving}
            >
              <option value="true">
                Active
              </option>

              <option value="false">
                Cancelled
              </option>
            </select>
          </Field>
        </div>
      </Modal>
    </div>
  );
}
