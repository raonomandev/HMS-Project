import { useState } from "react";
import {
  Plus,
  Search,
  Stethoscope,
  Pencil,
  Trash2,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import Modal, { Field } from "../components/Modal";
import { useHMS } from "../context/HMSContext";
import type { Doctor } from "../types";

type Department =
  | "Cardiology"
  | "Dermatology"
  | "Endocrinology"
  | "Neurology"
  | "Oncology"
  | "Anesthesiologists";

type Gender = "Male" | "Female";

type Status =
  | "Available"
  | "On Leave"
  | "In Surgery";

type DoctorForm = {
  Doctor_Name: string;
  Age: number;
  Gender: Gender;
  Department: Department;
  Experience: number;
  Phone: number;
  Status: Status;
};

const departments: Department[] = [
  "Cardiology",
  "Dermatology",
  "Endocrinology",
  "Neurology",
  "Oncology",
  "Anesthesiologists",
];

const statuses: Status[] = [
  "Available",
  "On Leave",
  "In Surgery",
];

const blankForm: DoctorForm = {
  Doctor_Name: "",
  Age: 30,
  Gender: "Male",
  Department: "Cardiology",
  Experience: 5,
  Phone: 0,
  Status: "Available",
};

export default function Doctors() {
  const {
    doctors,
    addDoctor,
    updateDoctor,
    deleteDoctor,
  } = useHMS();

  const [q, setQ] = useState("");

  const [dept, setDept] = useState<
    "All Departments" | Department
  >("All Departments");

  const [open, setOpen] = useState(false);

  const [editing, setEditing] =
    useState<Doctor | null>(null);

  const [form, setForm] =
    useState<DoctorForm>(blankForm);

  const filtered = doctors.filter((doctor) => {
    const searchText =
      `${doctor.Doctor_Name} ${doctor.Department}`.toLowerCase();

    const matchesSearch =
      searchText.includes(q.toLowerCase());

    const matchesDepartment =
      dept === "All Departments" ||
      doctor.Department === dept;

    return (
      matchesSearch &&
      matchesDepartment
    );
  });

  const openAddModal = () => {
    setEditing(null);

    setForm({
      ...blankForm,
      Phone: 0,
    });

    setOpen(true);
  };

  const openEditModal = (doctor: Doctor) => {
    setEditing(doctor);

    setForm({
      Doctor_Name: doctor.Doctor_Name,
      Age: doctor.Age,
      Gender: doctor.Gender,
      Department: doctor.Department,
      Experience: doctor.Experience,
      Phone: doctor.Phone,

      // Django returns a string status.
      Status: doctor.Status as Status,
    });

    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setEditing(null);

    setForm({
      ...blankForm,
      Phone: 0,
    });
  };

  const save = async () => {
    if (!form.Doctor_Name.trim()) {
      alert("Doctor name is required.");
      return;
    }

    if (form.Age <= 0) {
      alert("Age must be greater than 0.");
      return;
    }

    if (form.Experience < 0) {
      alert("Experience cannot be negative.");
      return;
    }

    if (form.Phone <= 0) {
      alert("Phone number is required.");
      return;
    }

    /*
     * IMPORTANT:
     *
     * Status is now sent as a STRING:
     *
     * "Available"
     * "On Leave"
     * "In Surgery"
     *
     * These exactly match the Django choices.
     */

    const payload = {
      Doctor_Name: form.Doctor_Name.trim(),
      Age: Number(form.Age),
      Gender: form.Gender,
      Department: form.Department,
      Experience: Number(form.Experience),
      Phone: Number(form.Phone),
      Status: form.Status,
    };

    console.log(
      "DOCTOR PAYLOAD:",
      JSON.stringify(payload, null, 2)
    );

    try {
      if (editing) {
        await updateDoctor(
          editing.id,
          payload
        );
      } else {
        await addDoctor(payload);
      }

      closeModal();
    } catch (error) {
      console.error(
        "Doctor save failed:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to save doctor."
      );
    }
  };

  const handleDelete = async (
    id: number,
    name: string
  ) => {
    const confirmed = window.confirm(
      `Delete ${name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteDoctor(id);
    } catch (error) {
      console.error(
        "Doctor delete failed:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to delete doctor."
      );
    }
  };

  return (
    <div>
      <PageHeader
        title="Doctors"
        subtitle="Manage physicians, specialties and availability."
        action={
          <button
            className="primary"
            onClick={openAddModal}
          >
            <Plus size={17} />
            Add Doctor
          </button>
        }
      />

      {/* Toolbar */}
      <div className="toolbar standalone">
        <div className="inline-search">
          <Search size={17} />

          <input
            value={q}
            onChange={(e) =>
              setQ(e.target.value)
            }
            placeholder="Search doctors..."
          />
        </div>

        <select
          value={dept}
          onChange={(e) =>
            setDept(
              e.target.value as
                | "All Departments"
                | Department
            )
          }
        >
          <option value="All Departments">
            All Departments
          </option>

          {departments.map(
            (department) => (
              <option
                key={department}
                value={department}
              >
                {department}
              </option>
            )
          )}
        </select>
      </div>

      {/* Doctors */}
      <div className="doctor-grid">
        {filtered.map((doctor) => (
          <div
            className="doctor-card"
            key={doctor.id}
          >
            <div className="card-actions">
              <button
                type="button"
                onClick={() =>
                  openEditModal(doctor)
                }
                title="Edit doctor"
              >
                <Pencil size={15} />
              </button>

              <button
                type="button"
                onClick={() =>
                  handleDelete(
                    doctor.id,
                    doctor.Doctor_Name
                  )
                }
                title="Delete doctor"
              >
                <Trash2 size={15} />
              </button>
            </div>

            <div className="doctor-avatar">
              <Stethoscope size={27} />
            </div>

            <h3>
              {doctor.Doctor_Name}
            </h3>

            <p>
              {doctor.Department}
            </p>

            <div className="doctor-meta">
              <span>
                Age
                <strong>
                  {doctor.Age}
                </strong>
              </span>

              <span>
                Experience
                <strong>
                  {doctor.Experience} years
                </strong>
              </span>
            </div>

            <div className="doctor-meta">
              <span>
                Gender
                <strong>
                  {doctor.Gender}
                </strong>
              </span>

              <span>
                Phone
                <strong>
                  {doctor.Phone}
                </strong>
              </span>
            </div>

            {/* Doctor Status */}
            <div
              className={`availability ${
                doctor.Status !==
                "Available"
                  ? "busy"
                  : ""
              }`}
            >
              <i />

              {doctor.Status}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <p>No doctors found.</p>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={open}
        title={
          editing
            ? "Edit Doctor"
            : "Add Doctor"
        }
        onClose={closeModal}
        footer={
          <>
            <button
              className="secondary"
              onClick={closeModal}
            >
              Cancel
            </button>

            <button
              className="primary"
              onClick={save}
            >
              {editing
                ? "Update Doctor"
                : "Add Doctor"}
            </button>
          </>
        }
      >
        <div className="form-grid">
          {/* Doctor Name */}
          <Field label="Doctor Name">
            <input
              type="text"
              value={form.Doctor_Name}
              onChange={(e) =>
                setForm({
                  ...form,
                  Doctor_Name:
                    e.target.value,
                })
              }
              placeholder="Enter doctor name"
            />
          </Field>

          {/* Age */}
          <Field label="Age">
            <input
              type="number"
              min="1"
              value={form.Age}
              onChange={(e) =>
                setForm({
                  ...form,
                  Age: Number(
                    e.target.value
                  ),
                })
              }
              placeholder="Enter age"
            />
          </Field>

          {/* Gender */}
          <Field label="Gender">
            <select
              value={form.Gender}
              onChange={(e) =>
                setForm({
                  ...form,
                  Gender:
                    e.target.value as Gender,
                })
              }
            >
              <option value="Male">
                Male
              </option>

              <option value="Female">
                Female
              </option>
            </select>
          </Field>

          {/* Department */}
          <Field label="Department">
            <select
              value={form.Department}
              onChange={(e) =>
                setForm({
                  ...form,
                  Department:
                    e.target
                      .value as Department,
                })
              }
            >
              {departments.map(
                (department) => (
                  <option
                    key={department}
                    value={department}
                  >
                    {department}
                  </option>
                )
              )}
            </select>
          </Field>

          {/* Experience */}
          <Field label="Experience (Years)">
            <input
              type="number"
              min="0"
              value={form.Experience}
              onChange={(e) =>
                setForm({
                  ...form,
                  Experience:
                    Number(
                      e.target.value
                    ),
                })
              }
              placeholder="Years of experience"
            />
          </Field>

          {/* Phone */}
          <Field label="Phone">
            <input
              type="number"
              value={
                form.Phone === 0
                  ? ""
                  : form.Phone
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  Phone: Number(
                    e.target.value
                  ),
                })
              }
              placeholder="Enter phone number"
            />
          </Field>

          {/* Status */}
          <Field label="Status">
            <select
              value={form.Status}
              onChange={(e) =>
                setForm({
                  ...form,
                  Status:
                    e.target
                      .value as Status,
                })
              }
            >
              <option value="Available">
                Available
              </option>

              <option value="On Leave">
                On Leave
              </option>

              <option value="In Surgery">
                In Surgery
              </option>
            </select>
          </Field>
        </div>
      </Modal>
    </div>
  );
}