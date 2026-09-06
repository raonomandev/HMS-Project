import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Download,
  Pill,
  AlertCircle,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import Modal, { Field } from "../components/Modal";
import { useHMS } from "../context/HMSContext";

const MEDICATION_OPTIONS = [
  "Amoxicilin",
  "Metformin",
  "Sumatriptan",
  "Aspirin",
  "Salbutamol",
] as const;

const DOSAGE_OPTIONS = [
  "500mg · 2/day",
  "850mg · 2/day",
  "50mg · 1/day",
  "75mg · 1/day",
  "100mcg · 2/day",
] as const;

type PrescriptionForm = {
  patient: string;
  doctor: string;
  appointment: string;
  medication: string;
  dosage: string;
};

const blankForm: PrescriptionForm = {
  patient: "",
  doctor: "",
  appointment: "",
  medication: "",
  dosage: "",
};

function getId(value: unknown): number {
  const id = Number(value);
  return Number.isFinite(id) ? id : 0;
}

function getPatientName(patient: any): string {
  return (
    String(patient?.name ?? patient?.Patient_Name ?? "").trim() ||
    `Patient #${getId(patient?.id)}`
  );
}

function getDoctorName(doctor: any): string {
  return (
    String(doctor?.Doctor_Name ?? doctor?.name ?? "").trim() ||
    `Doctor #${getId(doctor?.id)}`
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

export default function Prescriptions() {
  const {
    prescriptions,
    patients,
    doctors,
    appointments,
    addPrescription,
  } = useHMS();

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<PrescriptionForm>({
    ...blankForm,
  });

  const matchingAppointments = useMemo(() => {
    const patientId = getId(form.patient);
    const doctorId = getId(form.doctor);

    if (!patientId || !doctorId) return [];

    return appointments.filter(
      (appointment: any) =>
        Number(appointment.Patient) === patientId &&
        Number(appointment.Doctor) === doctorId
    );
  }, [appointments, form.patient, form.doctor]);

  const filteredPrescriptions = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return prescriptions;

    return prescriptions.filter((prescription) =>
      [
        prescription.patient,
        prescription.medication,
        prescription.dosage,
        prescription.doctor,
        prescription.issued,
        prescription.status,
        prescription.id,
        prescription.appointmentId,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [prescriptions, query]);

  const openModal = () => {
    setError("");

    const firstPatientId =
      patients.length > 0
        ? String(patients[0].id)
        : "";

    const firstDoctorId =
      doctors.length > 0
        ? String(doctors[0].id)
        : "";

    setForm({
      ...blankForm,
      patient: firstPatientId,
      doctor: firstDoctorId,
    });

    setOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setOpen(false);
    setError("");
    setForm({ ...blankForm });
  };

  const save = async () => {
    const patientId = getId(form.patient);
    const doctorId = getId(form.doctor);
    const appointmentId = getId(form.appointment);

    if (!patientId || !doctorId || !appointmentId) {
      setError(
        "Please select a patient, doctor and matching appointment."
      );
      return;
    }

    if (!form.medication) {
      setError("Please select a medication.");
      return;
    }

    if (!form.dosage) {
      setError("Please select a dosage.");
      return;
    }

    const appointmentExists = matchingAppointments.some(
      (appointment: any) =>
        Number(appointment.id) === appointmentId
    );

    if (!appointmentExists) {
      setError(
        "This patient does not have an appointment with the selected doctor. Prescription cannot be created."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      await addPrescription({
        patient: patientId,
        doctor: doctorId,
        appointment: appointmentId,
        Medication: form.medication,
        Dosage: form.dosage,
      });

      setSaving(false);
      setOpen(false);
      setForm({ ...blankForm });
    } catch (err) {
      console.error("Prescription save failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to create prescription."
      );

      setSaving(false);
    }
  };

  const exportPrescriptions = () => {
    if (filteredPrescriptions.length === 0) {
      alert("There are no prescriptions to export.");
      return;
    }

    const headers = [
      "ID",
      "Patient",
      "Patient ID",
      "Medication",
      "Dosage",
      "Doctor",
      "Doctor ID",
      "Appointment ID",
      "Issued",
      "Status",
    ];

    const rows = filteredPrescriptions.map((prescription) => [
      prescription.id,
      prescription.patient,
      prescription.patientId,
      prescription.medication,
      prescription.dosage,
      prescription.doctor,
      prescription.doctorId,
      prescription.appointmentId,
      formatDate(prescription.issued),
      prescription.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => {
            const text = String(value ?? "");
            return `"${text.replaceAll('"', '""')}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "prescriptions.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        subtitle="Create and manage patient prescriptions."
        action={
          <button
            className="primary"
            type="button"
            onClick={openModal}
            disabled={
              patients.length === 0 ||
              doctors.length === 0 ||
              appointments.length === 0 ||
              saving
            }
          >
            <Plus size={17} />
            New Prescription
          </button>
        }
      />

      <div className="panel">
        <div className="toolbar">
          <div className="inline-search">
            <Search size={17} />
            <input
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Search prescriptions..."
            />
          </div>

          <button
            className="secondary"
            type="button"
            onClick={exportPrescriptions}
          >
            <Download size={16} />
            Export
          </button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Medication</th>
                <th>Dosage</th>
                <th>Doctor</th>
                <th>Appointment</th>
                <th>Issued</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredPrescriptions.length > 0 ? (
                filteredPrescriptions.map((prescription) => (
                  <tr key={prescription.id}>
                    <td>
                      <div className="table-person">
                        <div className="mini-avatar">
                          <Pill size={15} />
                        </div>

                        <div>
                          <strong>
                            {prescription.patient}
                          </strong>
                          <small>
                            ID #{prescription.patientId}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong>
                        {prescription.medication}
                      </strong>
                    </td>

                    <td>{prescription.dosage}</td>

                    <td>
                      <div>
                        <strong>
                          {prescription.doctor}
                        </strong>
                        <small>
                          ID #{prescription.doctorId}
                        </small>
                      </div>
                    </td>

                    <td>
                      #{prescription.appointmentId}
                    </td>

                    <td>
                      {formatDate(prescription.issued)}
                    </td>

                    <td>
                      <span
                        className={
                          prescription.status === "Active"
                            ? "status-badge success"
                            : "status-badge danger"
                        }
                      >
                        {prescription.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      padding: "48px 20px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Pill size={28} />
                      <strong>
                        No prescriptions found
                      </strong>
                      <span>
                        Create a prescription or change
                        your search.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        title="New Prescription"
        onClose={closeModal}
        footer={
          <>
            <button
              className="secondary"
              type="button"
              onClick={closeModal}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              className="primary"
              type="button"
              onClick={save}
              disabled={
                saving ||
                patients.length === 0 ||
                doctors.length === 0 ||
                appointments.length === 0
              }
            >
              {saving ? "Creating..." : "Create Prescription"}
            </button>
          </>
        }
      >
        {error && (
          <div
            role="alert"
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "8px",
              marginBottom: "16px",
              padding: "12px 14px",
              borderRadius: "10px",
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="form-grid">
          <Field label="Patient">
            <select
              value={form.patient}
              onChange={(event) =>
                setForm({
                  ...form,
                  patient: event.target.value,
                  appointment: "",
                })
              }
              disabled={saving}
            >
              <option value="">Select patient</option>

              {patients.map((patient) => (
                <option
                  key={String(patient.id)}
                  value={String(patient.id)}
                >
                  {getPatientName(patient)}
                </option>
              ))}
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
              disabled={saving}
            >
              <option value="">Select doctor</option>

              {doctors.map((doctor) => (
                <option
                  key={String(doctor.id)}
                  value={String(doctor.id)}
                >
                  {getDoctorName(doctor)}
                </option>
              ))}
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
              disabled={
                saving ||
                !form.patient ||
                !form.doctor ||
                matchingAppointments.length === 0
              }
            >
              <option value="">
                {matchingAppointments.length === 0
                  ? "No matching appointment"
                  : "Select appointment"}
              </option>

              {matchingAppointments.map(
                (appointment: any) => (
                  <option
                    key={String(appointment.id)}
                    value={String(appointment.id)}
                  >
                    Appointment #{appointment.id} —{" "}
                    {formatDate(appointment.Date)}
                  </option>
                )
              )}
            </select>
          </Field>

          <Field label="Medication">
            <select
              value={form.medication}
              onChange={(event) =>
                setForm({
                  ...form,
                  medication: event.target.value,
                })
              }
              disabled={saving}
            >
              <option value="">Select medication</option>

              {MEDICATION_OPTIONS.map((medication) => (
                <option key={medication} value={medication}>
                  {medication}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Dosage">
            <select
              value={form.dosage}
              onChange={(event) =>
                setForm({
                  ...form,
                  dosage: event.target.value,
                })
              }
              disabled={saving}
            >
              <option value="">Select dosage</option>

              {DOSAGE_OPTIONS.map((dosage) => (
                <option key={dosage} value={dosage}>
                  {dosage}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {form.patient &&
          form.doctor &&
          matchingAppointments.length === 0 && (
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "8px",
                marginTop: "14px",
                padding: "12px 14px",
                borderRadius: "10px",
                fontSize: "13px",
              }}
            >
              <AlertCircle size={17} />
              <span>
                This patient has no appointment with the
                selected doctor. A prescription cannot be
                created until a matching appointment exists.
              </span>
            </div>
          )}

        <div
          style={{
            marginTop: "14px",
            fontSize: "12px",
            opacity: 0.72,
          }}
        >
          Appointment, patient and doctor are verified
          again by the Django API before the prescription
          is saved.
        </div>
      </Modal>
    </div>
  );
}
