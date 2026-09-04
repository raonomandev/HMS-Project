import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Plus,
  Search,
  UserRound,
  Pencil,
  Trash2,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import Modal, { Field } from "../components/Modal";
import { apiFetch } from "../services/api";

/*
 * =========================
 * BACKEND TYPES
 * =========================
 *
 * These values match the Django model exactly.
 */

type Gender = "Male" | "Female" | "other";

type Condition =
  | "Migraine"
  | "Hypertension"
  | "Diabetes"
  | "Cardiac Care"
  | "Asthma"
  | "Back Pain";

type Status =
  | "Critical"
  | "Recovered"
  | "Active";

type Patient = {
  id: number;
  name: string;
  age: number;
  gender: Gender;
  email: string;
  phone: number;
  Condition: Condition;
  status: Status;
};

/*
 * =========================
 * FORM TYPE
 * =========================
 *
 * Phone is kept as a string in the form so that:
 * - empty input is possible
 * - we do not get NaN
 * - validation is easier
 *
 * It is converted to Number before sending to Django.
 */

type PatientForm = {
  name: string;
  age: string;
  gender: Gender;
  email: string;
  phone: string;
  Condition: Condition;
  status: Status;
};

/*
 * =========================
 * CONSTANTS
 * =========================
 */

const genders: Gender[] = [
  "Male",
  "Female",
  "other",
];

const conditions: Condition[] = [
  "Migraine",
  "Hypertension",
  "Diabetes",
  "Cardiac Care",
  "Asthma",
  "Back Pain",
];

const statuses: Status[] = [
  "Critical",
  "Recovered",
  "Active",
];

const blankForm: PatientForm = {
  name: "",
  age: "",
  gender: "Male",
  email: "",
  phone: "",
  Condition: "Migraine",
  status: "Active",
};

/*
 * =========================
 * API TYPE
 * =========================
 *
 * This represents exactly what your
 * PatientSerializer returns.
 */

type PatientResponse = {
  id: number;
  name: string;
  age: number;
  gender: string;
  email: string;
  phone: number | string;
  Condition: string;
  status: string;
};

/*
 * =========================
 * NORMALIZATION
 * =========================
 *
 * Keeps frontend safe if Django ever
 * returns unexpected values.
 */

const normalizeGender = (
  value: string
): Gender => {
  if (
    value === "Female" ||
    value === "other"
  ) {
    return value;
  }

  return "Male";
};

const normalizeCondition = (
  value: string
): Condition => {
  if (
    conditions.includes(
      value as Condition
    )
  ) {
    return value as Condition;
  }

  return "Migraine";
};

const normalizeStatus = (
  value: string
): Status => {
  if (
    statuses.includes(
      value as Status
    )
  ) {
    return value as Status;
  }

  return "Active";
};

const mapPatient = (
  patient: PatientResponse
): Patient => ({
  id: Number(patient.id),

  name: String(
    patient.name ?? ""
  ),

  age: Number(
    patient.age ?? 0
  ),

  gender: normalizeGender(
    String(
      patient.gender ?? "Male"
    )
  ),

  email: String(
    patient.email ?? ""
  ),

  phone: Number(
    patient.phone ?? 0
  ),

  Condition: normalizeCondition(
    String(
      patient.Condition ?? "Migraine"
    )
  ),

  status: normalizeStatus(
    String(
      patient.status ?? "Active"
    )
  ),
});

/*
 * =========================
 * COMPONENT
 * =========================
 */

export default function Patients() {
  const [patients, setPatients] =
    useState<Patient[]>([]);

  const [q, setQ] =
    useState("");

  const [conditionFilter, setConditionFilter] =
    useState<
      "All Conditions" | Condition
    >("All Conditions");

  const [statusFilter, setStatusFilter] =
    useState<
      "All Statuses" | Status
    >("All Statuses");

  const [open, setOpen] =
    useState(false);

  const [editing, setEditing] =
    useState<Patient | null>(null);

  const [form, setForm] =
    useState<PatientForm>(
      blankForm
    );

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  /*
   * =========================
   * LOAD PATIENTS
   * =========================
   */

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await apiFetch<PatientResponse[]>(
          "/patient/"
        );

      const mappedPatients =
        Array.isArray(data)
          ? data.map(mapPatient)
          : [];

      setPatients(mappedPatients);
    } catch (error) {
      console.error(
        "Patient load failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load patients."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  /*
   * =========================
   * FILTER PATIENTS
   * =========================
   */

  const filtered = useMemo(() => {
    const query =
      q.trim().toLowerCase();

    return patients.filter(
      (patient) => {
        const searchText = [
          patient.name,
          patient.email,
          patient.phone,
          patient.gender,
          patient.Condition,
          patient.status,
        ]
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          searchText.includes(query);

        const matchesCondition =
          conditionFilter ===
            "All Conditions" ||
          patient.Condition ===
            conditionFilter;

        const matchesStatus =
          statusFilter ===
            "All Statuses" ||
          patient.status ===
            statusFilter;

        return (
          matchesSearch &&
          matchesCondition &&
          matchesStatus
        );
      }
    );
  }, [
    patients,
    q,
    conditionFilter,
    statusFilter,
  ]);

  /*
   * =========================
   * ADD PATIENT
   * =========================
   */

  const openAddModal = () => {
    setEditing(null);

    setForm({
      ...blankForm,
    });

    setError("");
    setOpen(true);
  };

  /*
   * =========================
   * EDIT PATIENT
   * =========================
   */

  const openEditModal = (
    patient: Patient
  ) => {
    setEditing(patient);

    setForm({
      name: patient.name,
      age:
        patient.age > 0
          ? String(patient.age)
          : "",
      gender: patient.gender,
      email: patient.email,
      phone:
        patient.phone > 0
          ? String(patient.phone)
          : "",
      Condition:
        patient.Condition,
      status:
        patient.status,
    });

    setError("");
    setOpen(true);
  };

  /*
   * =========================
   * CLOSE MODAL
   * =========================
   */

  const closeModal = () => {
    if (saving) {
      return;
    }

    setOpen(false);
    setEditing(null);
    setError("");

    setForm({
      ...blankForm,
    });
  };

  /*
   * =========================
   * FORM VALIDATION
   * =========================
   */

  const validateForm = () => {
    const name =
      form.name.trim();

    const age =
      form.age.trim();

    const email =
      form.email.trim();

    const phone =
      form.phone.trim();

    if (!name) {
      return "Patient name is required.";
    }

    if (!age) {
      return "Patient age is required.";
    }

    if (!/^\d+$/.test(age)) {
      return "Age must be a valid number.";
    }

    const numericAge =
      Number(age);

    if (
      numericAge <= 0
    ) {
      return "Age must be greater than 0.";
    }

    if (
      numericAge > 150
    ) {
      return "Please enter a valid age.";
    }

    if (!email) {
      return "Email address is required.";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email
      )
    ) {
      return "Please enter a valid email address.";
    }

    if (!phone) {
      return "Phone number is required.";
    }

    /*
     * Django backend uses IntegerField
     * for phone, therefore only digits
     * are accepted here.
     */

    if (!/^\d+$/.test(phone)) {
      return "Phone number must contain digits only.";
    }

    if (
      Number(phone) <= 0
    ) {
      return "Phone number is required.";
    }

    return null;
  };

  /*
   * =========================
   * SAVE PATIENT
   * =========================
   */

  const save = async () => {
    const validationError =
      validateForm();

    if (validationError) {
      setError(
        validationError
      );

      return;
    }

    /*
     * IMPORTANT:
     *
     * These field names MUST match
     * PatientSerializer exactly:
     *
     * name
     * age
     * gender
     * email
     * phone
     * Condition
     * status
     */

    const payload = {
      name:
        form.name.trim(),

      age:
        Number(form.age),

      gender:
        form.gender,

      email:
        form.email.trim(),

      phone:
        Number(form.phone),

      Condition:
        form.Condition,

      status:
        form.status,
    };

    try {
      setSaving(true);
      setError("");

      if (editing) {
        /*
         * PUT is supported by
         * RetrieveUpdateDestroyAPIView.
         */

        const updated =
          await apiFetch<PatientResponse>(
            `/patient/${editing.id}/`,
            {
              method: "PUT",
              body: JSON.stringify(
                payload
              ),
            }
          );

        const updatedPatient =
          mapPatient(updated);

        setPatients(
          (current) =>
            current.map(
              (patient) =>
                patient.id ===
                editing.id
                  ? updatedPatient
                  : patient
            )
        );
      } else {
        /*
         * POST is supported by
         * ListCreateAPIView.
         */

        const created =
          await apiFetch<PatientResponse>(
            "/patient/",
            {
              method: "POST",
              body: JSON.stringify(
                payload
              ),
            }
          );

        const newPatient =
          mapPatient(created);

        setPatients(
          (current) => [
            ...current,
            newPatient,
          ]
        );
      }

      closeModal();
    } catch (error) {
      console.error(
        "Patient save failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to save patient."
      );
    } finally {
      setSaving(false);
    }
  };

  /*
   * =========================
   * DELETE PATIENT
   * =========================
   */

  const handleDelete = async (
    id: number,
    name: string
  ) => {
    const confirmed =
      window.confirm(
        `Delete ${name}?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await apiFetch<void>(
        `/patient/${id}/`,
        {
          method: "DELETE",
        }
      );

      setPatients(
        (current) =>
          current.filter(
            (patient) =>
              patient.id !== id
          )
      );
    } catch (error) {
      console.error(
        "Patient delete failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to delete patient."
      );
    }
  };

  /*
   * =========================
   * STATUS CLASS
   * =========================
   */

  const getStatusClass = (
    status: Status
  ) => {
    if (status === "Active") {
      return "availability";
    }

    if (status === "Critical") {
      return "availability critical";
    }

    return "availability busy";
  };

  /*
   * =========================
   * RENDER
   * =========================
   */

  return (
    <div>
      {/* =========================
          HEADER
          ========================= */}

      <PageHeader
        title="Patients"
        subtitle="Manage patient records, medical conditions and current status."
        action={
          <button
            className="primary"
            onClick={
              openAddModal
            }
          >
            <Plus size={17} />
            Add Patient
          </button>
        }
      />

      {/* =========================
          ERROR
          ========================= */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* =========================
          TOOLBAR
          ========================= */}

      <div className="toolbar standalone">
        <div className="inline-search">
          <Search size={17} />

          <input
            value={q}
            onChange={(e) =>
              setQ(
                e.target.value
              )
            }
            placeholder="Search patients..."
          />
        </div>

        <select
          value={
            conditionFilter
          }
          onChange={(e) =>
            setConditionFilter(
              e.target.value as
                | "All Conditions"
                | Condition
            )
          }
        >
          <option value="All Conditions">
            All Conditions
          </option>

          {conditions.map(
            (condition) => (
              <option
                key={condition}
                value={condition}
              >
                {condition}
              </option>
            )
          )}
        </select>

        <select
          value={
            statusFilter
          }
          onChange={(e) =>
            setStatusFilter(
              e.target.value as
                | "All Statuses"
                | Status
            )
          }
        >
          <option value="All Statuses">
            All Statuses
          </option>

          {statuses.map(
            (status) => (
              <option
                key={status}
                value={status}
              >
                {status}
              </option>
            )
          )}
        </select>
      </div>

      {/* =========================
          PATIENT GRID
          ========================= */}

      {loading ? (
        <div className="empty-state">
          <p>
            Loading patients...
          </p>
        </div>
      ) : (
        <div className="doctor-grid">
          {filtered.map(
            (patient) => (
              <div
                className="doctor-card"
                key={patient.id}
              >
                {/* Card Actions */}

                <div className="card-actions">
                  <button
                    type="button"
                    onClick={() =>
                      openEditModal(
                        patient
                      )
                    }
                    title="Edit patient"
                  >
                    <Pencil
                      size={15}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(
                        patient.id,
                        patient.name
                      )
                    }
                    title="Delete patient"
                  >
                    <Trash2
                      size={15}
                    />
                  </button>
                </div>

                {/* Avatar */}

                <div className="doctor-avatar">
                  <UserRound
                    size={27}
                  />
                </div>

                {/* Name */}

                <h3>
                  {patient.name}
                </h3>

                {/* Condition */}

                <p>
                  {patient.Condition}
                </p>

                {/* Age / Gender */}

                <div className="doctor-meta">
                  <span>
                    Age

                    <strong>
                      {patient.age}
                    </strong>
                  </span>

                  <span>
                    Gender

                    <strong>
                      {patient.gender}
                    </strong>
                  </span>
                </div>

                {/* Email / Phone */}

                <div className="doctor-meta">
                  <span>
                    Email

                    <strong
                      title={
                        patient.email
                      }
                    >
                      {patient.email}
                    </strong>
                  </span>

                  <span>
                    Phone

                    <strong>
                      {patient.phone}
                    </strong>
                  </span>
                </div>

                {/* Patient Status */}

                <div
                  className={getStatusClass(
                    patient.status
                  )}
                >
                  <i />

                  {patient.status}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* =========================
          EMPTY STATE
          ========================= */}

      {!loading &&
        filtered.length === 0 && (
          <div className="empty-state">
            <p>
              No patients found.
            </p>
          </div>
        )}

      {/* =========================
          ADD / EDIT MODAL
          ========================= */}

      <Modal
        open={open}
        title={
          editing
            ? "Edit Patient"
            : "Add Patient"
        }
        onClose={closeModal}
        footer={
          <>
            <button
              className="secondary"
              onClick={
                closeModal
              }
              disabled={saving}
            >
              Cancel
            </button>

            <button
              className="primary"
              onClick={save}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editing
                ? "Update Patient"
                : "Add Patient"}
            </button>
          </>
        }
      >
        <div className="form-grid">
          {/* =========================
              NAME
              ========================= */}

          <Field label="Patient Name">
            <input
              type="text"
              value={
                form.name
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  name:
                    e.target.value,
                })
              }
              placeholder="Enter patient name"
              disabled={saving}
            />
          </Field>

          {/* =========================
              AGE
              ========================= */}

          <Field label="Age">
            <input
              type="number"
              min="1"
              max="150"
              value={
                form.age
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  age:
                    e.target.value,
                })
              }
              placeholder="Enter age"
              disabled={saving}
            />
          </Field>

          {/* =========================
              GENDER
              ========================= */}

          <Field label="Gender">
            <select
              value={
                form.gender
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  gender:
                    e.target.value as Gender,
                })
              }
              disabled={saving}
            >
              {genders.map(
                (gender) => (
                  <option
                    key={gender}
                    value={gender}
                  >
                    {gender ===
                    "other"
                      ? "Other"
                      : gender}
                  </option>
                )
              )}
            </select>
          </Field>

          {/* =========================
              EMAIL
              ========================= */}

          <Field label="Email">
            <input
              type="email"
              value={
                form.email
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  email:
                    e.target.value,
                })
              }
              placeholder="patient@example.com"
              disabled={saving}
            />
          </Field>

          {/* =========================
              PHONE
              ========================= */}

          <Field label="Phone">
            <input
              type="tel"
              inputMode="numeric"
              value={
                form.phone
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  phone:
                    e.target.value.replace(
                      /\D/g,
                      ""
                    ),
                })
              }
              placeholder="Enter phone number"
              disabled={saving}
            />
          </Field>

          {/* =========================
              CONDITION
              ========================= */}

          <Field label="Condition">
            <select
              value={
                form.Condition
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  Condition:
                    e.target
                      .value as Condition,
                })
              }
              disabled={saving}
            >
              {conditions.map(
                (condition) => (
                  <option
                    key={condition}
                    value={condition}
                  >
                    {condition}
                  </option>
                )
              )}
            </select>
          </Field>

          {/* =========================
              STATUS
              ========================= */}

          <Field label="Status">
            <select
              value={
                form.status
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  status:
                    e.target
                      .value as Status,
                })
              }
              disabled={saving}
            >
              {statuses.map(
                (status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                )
              )}
            </select>
          </Field>
        </div>

        {/* Modal Error */}

        {error && (
          <div className="error-message modal-error">
            {error}
          </div>
        )}
      </Modal>
    </div>
  );
}
