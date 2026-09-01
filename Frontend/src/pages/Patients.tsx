import { useEffect, useState } from "react";
import { Plus, Search, Filter, Eye, Pencil, Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Modal, { Field } from "../components/Modal";
import { apiFetch } from "../services/api";
import type { Patient } from "../types";

const blank = {
  name: "",
  age: 30,
  gender: "Female" as const,
  phone: "",
  email: "",
  condition: "",
  status: "Active" as const,
};

export default function Patients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState(blank);

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const data = await apiFetch<Patient[]>("/patient/");
      setPatients(data);
    } catch (error) {
      console.error("Failed to load patients:", error);
      alert("Failed to load patients from server.");
    }
  };

  const filtered = patients.filter((p) =>
    `${p.name} ${p.id} ${p.condition}`
      .toLowerCase()
      .includes(q.toLowerCase())
  );

  const edit = (p: Patient) => {
    setEditing(p);
    setForm({ ...p });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim() || !form.condition.trim()) {
      return alert("Name and condition are required.");
    }

    try {
      if (editing) {
        const updated = await apiFetch<Patient>(`/patient/${editing.id}/`, {
          method: "PUT",
          body: JSON.stringify(form),
        });

        setPatients((prev) =>
          prev.map((p) => (p.id === editing.id ? updated : p))
        );
      } else {
        const created = await apiFetch<Patient>("/patient/", {
          method: "POST",
          body: JSON.stringify(form),
        });

        setPatients((prev) => [...prev, created]);
      }

      setOpen(false);
      setEditing(null);
      setForm(blank);
    } catch (error) {
      console.error("Failed to save patient:", error);
      alert("Failed to save patient.");
    }
  };

  const deletePatient = async (id: Patient["id"]) => {
    try {
      await apiFetch(`/patient/${id}/`, {
        method: "DELETE",
      });

      setPatients((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error("Failed to delete patient:", error);
      alert("Failed to delete patient.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Patients"
        subtitle="Manage patient profiles and medical information."
        action={
          <button
            className="primary"
            onClick={() => {
              setEditing(null);
              setForm(blank);
              setOpen(true);
            }}
          >
            <Plus size={17} /> Add Patient
          </button>
        }
      />

      <div className="panel">
        <div className="toolbar">
          <div className="inline-search">
            <Search size={17} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search patients..."
            />
          </div>

          <button className="secondary">
            <Filter size={16} /> Filters
          </button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>ID</th>
                <th>Age / Gender</th>
                <th>Phone</th>
                <th>Condition</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="table-person">
                      <div className="mini-avatar">
                        {p.name
                          .split(" ")
                          .map((x) => x[0])
                          .join("")}
                      </div>
                      <strong>{p.name}</strong>
                    </div>
                  </td>

                  <td>{p.id}</td>
                  <td>
                    {p.age} / {p.gender}
                  </td>
                  <td>{p.phone}</td>
                  <td>{p.condition}</td>

                  <td>
                    <StatusBadge status={p.status} />
                  </td>

                  <td>
                    <div className="row-actions">
                      <button
                        title="View"
                        onClick={() =>
                          alert(
                            `${p.name}\n${p.email}\n${p.phone}\n${p.condition}`
                          )
                        }
                      >
                        <Eye size={16} />
                      </button>

                      <button title="Edit" onClick={() => edit(p)}>
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Delete"
                        onClick={() =>
                          confirm(`Delete ${p.name}?`) &&
                          deletePatient(p.id)
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        title={editing ? "Edit Patient" : "Add Patient"}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button className="secondary" onClick={() => setOpen(false)}>
              Cancel
            </button>

            <button className="primary" onClick={save}>
              {editing ? "Update" : "Create Patient"}
            </button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Full name">
            <input
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
          </Field>

          <Field label="Age">
            <input
              type="number"
              value={form.age}
              onChange={(e) =>
                setForm({ ...form, age: Number(e.target.value) })
              }
            />
          </Field>

          <Field label="Gender">
            <select
              value={form.gender}
              onChange={(e) =>
                setForm({
                  ...form,
                  gender: e.target.value as Patient["gender"],
                })
              }
            >
              <option>Female</option>
              <option>Male</option>
            </select>
          </Field>

          <Field label="Status">
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as Patient["status"],
                })
              }
            >
              <option>Active</option>
              <option>Recovered</option>
              <option>Critical</option>
            </select>
          </Field>

          <Field label="Phone">
            <input
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
            />
          </Field>

          <Field label="Email">
            <input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </Field>

          <Field label="Condition">
            <input
              value={form.condition}
              onChange={(e) =>
                setForm({ ...form, condition: e.target.value })
              }
            />
          </Field>
        </div>
      </Modal>
    </div>
  );
}