import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  FileText,
  Eye,
  Pencil,
  Trash2,
  Download,
  CalendarDays,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import Modal, { Field } from "../components/Modal";
import { useHMS } from "../context/HMSContext";

import type { Appointment, Doctor, Patient } from "../types";
import type { RecordItem } from "../context/HMSContext";

type RecordForm = {
  patient: string;
  doctor: string;
  appointment: string;
};

const blankForm: RecordForm = {
  patient: "",
  doctor: "",
  appointment: "",
};

function getId(value: unknown): number {
  const id = Number(value);
  return Number.isFinite(id) ? id : 0;
}

function getPatientName(patient: Patient): string {
  const value = patient as Patient & {
    Patient_Name?: string;
    name?: string;
  };

  return (
    value.name?.trim() ||
    value.Patient_Name?.trim() ||
    `Patient #${getId(patient.id)}`
  );
}

function getDoctorName(doctor: Doctor): string {
  const value = doctor as Doctor & {
    Doctor_Name?: string;
    name?: string;
  };

  return (
    value.Doctor_Name?.trim() ||
    value.name?.trim() ||
    `Doctor #${getId(doctor.id)}`
  );
}

function formatDate(value: unknown): string {
  if (!value) return "—";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function Records() {
  const {
    records,
    patients,
    doctors,
    appointments,
    addRecord,
    updateRecord,
    deleteRecord,
  } = useHMS();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<RecordItem | null>(null);
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [form, setForm] = useState<RecordForm>(blankForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [error, setError] = useState("");

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return records;

    return records.filter((record) =>
      [
        record.patient,
        record.doctor,
        record.id,
        record.patientId,
        record.doctorId,
        record.appointmentId,
        record.date,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [records, search]);

  const matchingAppointments = useMemo(() => {
    const patientId = getId(form.patient);
    const doctorId = getId(form.doctor);

    if (!patientId || !doctorId) return [];

    return appointments.filter((appointment: Appointment) => {
      return (
        getId(appointment.Patient) === patientId &&
        getId(appointment.Doctor) === doctorId
      );
    });
  }, [appointments, form.patient, form.doctor]);

  const openAddModal = () => {
    setEditing(null);
    setError("");
    setForm({
      patient: "",
      doctor: "",
      appointment: "",
    });
    setOpen(true);
  };

  const openEditModal = (record: RecordItem) => {
    setEditing(record);
    setError("");
    setForm({
      patient: String(record.patientId),
      doctor: String(record.doctorId),
      appointment: String(record.appointmentId),
    });
    setOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setOpen(false);
    setEditing(null);
    setError("");
    setForm({ ...blankForm });
  };

  const save = async () => {
    const patientId = getId(form.patient);
    const doctorId = getId(form.doctor);
    const appointmentId = getId(form.appointment);

    if (!patientId || !doctorId || !appointmentId) {
      setError("Please select a patient, doctor and appointment.");
      return;
    }

    const selectedAppointment = appointments.find(
      (appointment: Appointment) =>
        getId(appointment.id) === appointmentId
    );

    if (!selectedAppointment) {
      setError("Selected appointment was not found.");
      return;
    }

    if (
      getId(selectedAppointment.Patient) !== patientId ||
      getId(selectedAppointment.Doctor) !== doctorId
    ) {
      setError(
        "The selected appointment does not belong to this patient and doctor."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editing) {
        await updateRecord(editing.id, {
          patient: patientId,
          doctor: doctorId,
          appointment: appointmentId,
        });
      } else {
        await addRecord({
          patient: patientId,
          doctor: doctorId,
          appointment: appointmentId,
        });
      }

      setOpen(false);
      setEditing(null);
      setForm({ ...blankForm });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save medical record."
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (record: RecordItem) => {
    const confirmed = window.confirm(
      `Delete medical record #${record.id} for ${record.patient}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(record.id);
      await deleteRecord(record.id);

      if (view && String(view.id) === String(record.id)) {
        setView(null);
      }
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Failed to delete medical record."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const exportRecords = () => {
    if (filteredRecords.length === 0) {
      window.alert("There are no medical records to export.");
      return;
    }

    const header = [
      "Record ID",
      "Patient",
      "Patient ID",
      "Doctor",
      "Doctor ID",
      "Appointment ID",
      "Created Date",
    ];

    const rows = filteredRecords.map((record) => [
      record.id,
      record.patient,
      record.patientId,
      record.doctor,
      record.doctorId,
      record.appointmentId,
      formatDate(record.date),
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "medical-records.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Medical Records"
        subtitle="Access and manage patient medical histories."
        action={
          <button
            type="button"
            className="primary"
            onClick={openAddModal}
            disabled={patients.length === 0 || doctors.length === 0}
          >
            <Plus size={17} />
            New Record
          </button>
        }
      />

      <div className="panel">
        <div className="toolbar">
          <div className="inline-search">
            <Search size={17} />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search medical records..."
              aria-label="Search medical records"
            />
          </div>

          <button
            type="button"
            className="secondary"
            onClick={exportRecords}
          >
            <Download size={16} />
            Export
          </button>
        </div>

        <div className="panel-head">
          <div>
            <h2>Medical Records</h2>
            <p>
              Showing {filteredRecords.length} of {records.length} record
              {records.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <div className="record-list">
          {filteredRecords.map((record) => {
            const isDeleting =
              String(deletingId) === String(record.id);

            return (
              <div className="record-row" key={String(record.id)}>
                <div className="record-icon">
                  <FileText size={20} />
                </div>

                <div className="record-main">
                  <strong>{record.patient}</strong>
                  <span>
                    Record #{record.id} · Appointment #{record.appointmentId}
                  </span>
                </div>

                <div>
                  <span className="muted">Doctor</span>
                  <strong>{record.doctor}</strong>
                </div>

                <div>
                  <span className="muted">Created</span>
                  <strong>{formatDate(record.date)}</strong>
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="secondary small"
                    onClick={() => setView(record)}
                    disabled={isDeleting}
                    title="View medical record"
                    aria-label={`View medical record ${record.id}`}
                  >
                    <Eye size={15} />
                  </button>

                  <button
                    type="button"
                    className="secondary small"
                    onClick={() => openEditModal(record)}
                    disabled={isDeleting}
                    title="Edit medical record"
                    aria-label={`Edit medical record ${record.id}`}
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    type="button"
                    className="secondary small"
                    onClick={() => remove(record)}
                    disabled={isDeleting}
                    title="Delete medical record"
                    aria-label={`Delete medical record ${record.id}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredRecords.length === 0 && (
            <div className="empty-state">
              <FileText size={30} />
              <p>No medical records found.</p>
              <small>
                {records.length === 0
                  ? "Create a record after an appointment exists for the selected patient and doctor."
                  : "Try changing your search."}
              </small>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={open}
        title={editing ? "Edit Medical Record" : "New Medical Record"}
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
              disabled={saving || matchingAppointments.length === 0}
            >
              {saving
                ? "Saving..."
                : editing
                ? "Update Record"
                : "Create Record"}
            </button>
          </>
        }
      >
        {error && (
          <div
            style={{
              marginBottom: 14,
              padding: "10px 12px",
              borderRadius: 8,
              background: "rgba(239, 68, 68, 0.10)",
              border: "1px solid rgba(239, 68, 68, 0.25)",
              color: "#ef4444",
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        <div className="form-grid">
          <Field label="Patient">
            <select
              value={form.patient}
              onChange={(event) =>
                setForm({
                  patient: event.target.value,
                  doctor: "",
                  appointment: "",
                })
              }
              disabled={saving}
            >
              <option value="">Select patient</option>

              {patients.map((patient) => {
                const patientId = getId(patient.id);

                return (
                  <option
                    key={patientId}
                    value={patientId}
                  >
                    {getPatientName(patient)}
                  </option>
                );
              })}
            </select>
          </Field>

          <Field label="Doctor">
            <select
              value={form.doctor}
              onChange={(event) =>
                setForm({
                  ...form,
                  doctor: event.target.value,
                  appointment: "",
                })
              }
              disabled={saving || !form.patient}
            >
              <option value="">Select doctor</option>

              {doctors.map((doctor) => {
                const doctorId = getId(doctor.id);

                return (
                  <option
                    key={doctorId}
                    value={doctorId}
                  >
                    {getDoctorName(doctor)}
                  </option>
                );
              })}
            </select>
          </Field>

          <Field label="Appointment">
            <select
              value={form.appointment}
              onChange={(event) =>
                setForm({
                  ...form,
                  appointment: event.target.value,
                })
              }
              disabled={saving || !form.patient || !form.doctor}
            >
              <option value="">Select appointment</option>

              {matchingAppointments.map((appointment) => (
                <option
                  key={getId(appointment.id)}
                  value={getId(appointment.id)}
                >
                  Appointment #{getId(appointment.id)} — {formatDate(appointment.Date)}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {form.patient && form.doctor && matchingAppointments.length === 0 && (
          <div
            style={{
              marginTop: 12,
              padding: "10px 12px",
              borderRadius: 8,
              fontSize: 13,
              background: "rgba(245, 158, 11, 0.10)",
              border: "1px solid rgba(245, 158, 11, 0.25)",
            }}
          >
            No appointment exists for this patient and doctor. Create the
            appointment first, then create the medical record.
          </div>
        )}

        <div
          style={{
            marginTop: 14,
            display: "flex",
            gap: 8,
            alignItems: "center",
            fontSize: 12,
            opacity: 0.72,
          }}
        >
          <CalendarDays size={14} />
          The record date is created automatically by Django.
        </div>
      </Modal>

      <Modal
        open={view !== null}
        title="Medical Record"
        onClose={() => setView(null)}
      >
        {view && (
          <div className="detail">
            <strong>{view.patient}</strong>
            <span>
              Record #{view.id} · Created {formatDate(view.date)}
            </span>

            <p>
              <b>Patient ID:</b> {view.patientId}
            </p>

            <p>
              <b>Doctor:</b> {view.doctor}
            </p>

            <p>
              <b>Doctor ID:</b> {view.doctorId}
            </p>

            <p>
              <b>Appointment ID:</b> {view.appointmentId}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
