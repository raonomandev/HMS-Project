import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  doctors as seedDoctors,
  patients as seedPatients,
} from "../data/mock";

import type {
  Appointment,
  Doctor,
  Patient,
} from "../types";

import { apiFetch } from "../services/api";

/* =========================================================
   TYPES
========================================================= */

type Prescription = {
  id: string;
  patient: string;
  medication: string;
  dosage: string;
  doctor: string;
  issued: string;
  status: "Active" | "Completed";
};

type Bill = {
  id: string;
  patient: string;
  amount: number;
  date: string;
  status: "Paid" | "Pending";
};

export type RecordItem = {
  id: string | number;
  patient: string;
  doctor: string;
  patientId: number;
  doctorId: number;
  appointmentId: number;
  date: string;
};

type Message = {
  id: string;
  from: string;
  subject: string;
  body: string;
  read: boolean;
  date: string;
};

type Notification = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  date: string;
};

type Settings = {
  hospitalName: string;
  adminName: string;
  email: string;
  phone: string;
  timezone: string;
  emailAlerts: boolean;
  appointmentAlerts: boolean;
  darkMode: boolean;
};

type HMSState = {
  patients: Patient[];
  doctors: Doctor[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  bills: Bill[];
  records: RecordItem[];
  messages: Message[];
  notifications: Notification[];
  settings: Settings;

  addPatient: (
    p: Omit<Patient, "id">
  ) => Promise<void>;

  updatePatient: (
    id: string,
    p: Partial<Patient>
  ) => Promise<void>;

  deletePatient: (
    id: string
  ) => Promise<void>;

  addDoctor: (
    d: Omit<Doctor, "id">
  ) => Promise<void>;

  updateDoctor: (
    id: number,
    d: Partial<Doctor>
  ) => Promise<void>;

  deleteDoctor: (
    id: number
  ) => Promise<void>;

  addAppointment: (
    a: Omit<Appointment, "id" | "Date">
  ) => Promise<void>;

  updateAppointment: (
    id: number,
    a: Partial<Omit<Appointment, "id" | "Date">>
  ) => Promise<void>;

  deleteAppointment: (
    id: number
  ) => Promise<void>;

  addPrescription: (
    p: Omit<Prescription, "id">
  ) => void;

  addBill: (
    b: Omit<Bill, "id">
  ) => void;

  addRecord: (r: {
    patient: number;
    doctor: number;
    appointment: number;
  }) => Promise<void>;

  updateRecord: (
    id: string | number,
    r: {
      patient?: number;
      doctor?: number;
      appointment?: number;
    }
  ) => Promise<void>;

  deleteRecord: (
    id: string | number
  ) => Promise<void>;

  sendMessage: (
    m: Omit<Message, "id" | "read" | "date">
  ) => void;

  markAllNotificationsRead: () => void;

  saveSettings: (
    s: Settings
  ) => void;

  resetData: () => void;
};

/* =========================================================
   DEFAULTS
========================================================= */

const defaults: Settings = {
  hospitalName: "MediFlow Hospital",
  adminName: "Noman",
  email: "admin@mediflow.local",
  phone: "+92 300 0000000",
  timezone: "Asia/Karachi",
  emailAlerts: true,
  appointmentAlerts: true,
  darkMode: true,
};

/* =========================================================
   SEED DATA
========================================================= */

const seedPrescriptions: Prescription[] =
  seedPatients.slice(0, 5).map((p, i) => ({
    id: `RX-${700 + i}`,
    patient: p.name,
    medication: [
      "Amoxicillin",
      "Metformin",
      "Sumatriptan",
      "Aspirin",
      "Salbutamol",
    ][i],
    dosage: [
      "500mg · 2/day",
      "850mg · 2/day",
      "50mg · 1/day",
      "75mg · 1/day",
      "100mcg · 2/day",
    ][i],
    doctor:
      seedDoctors[i % seedDoctors.length].Doctor_Name,
    issued: `Aug ${8 - i}, 2026`,
    status: "Active",
  }));

const seedBills: Bill[] = [
  {
    id: "INV-1048",
    patient: "Ayesha Khan",
    amount: 420,
    date: "Aug 08, 2026",
    status: "Paid",
  },
  {
    id: "INV-1047",
    patient: "Ahmed Raza",
    amount: 285.5,
    date: "Aug 08, 2026",
    status: "Pending",
  },
  {
    id: "INV-1046",
    patient: "Usman Tariq",
    amount: 1240,
    date: "Aug 07, 2026",
    status: "Paid",
  },
  {
    id: "INV-1045",
    patient: "Sara Ali",
    amount: 180,
    date: "Aug 07, 2026",
    status: "Paid",
  },
];

const seedRecords: RecordItem[] =
  seedPatients.map((p, i) => ({
    id: `MR-${900 + i}`,
    patient: p.name,
    type: "Consultation",
    diagnosis: p.Condition,
    doctor:
      seedDoctors[i % seedDoctors.length].Doctor_Name,
    date: `2026-08-${String(
      8 - i
    ).padStart(2, "0")}`,
    notes:
      "Clinical notes available for review.",
  }));

const seedMessages: Message[] = [
  {
    id: "MSG-1",
    from: "Dr. Sarah Ahmed",
    subject: "Cardiology rounds",
    body:
      "Please review today's cardiology schedule before rounds.",
    read: false,
    date: "Today",
  },
  {
    id: "MSG-2",
    from: "Nursing Desk",
    subject: "Ward update",
    body:
      "Ward 2 has two discharges scheduled this afternoon.",
    read: true,
    date: "Yesterday",
  },
];

const seedNotifications: Notification[] = [
  {
    id: "N-1",
    title: "New appointment",
    body:
      "Ayesha Khan has an appointment at 09:30 AM.",
    read: false,
    date: "Today",
  },
  {
    id: "N-2",
    title: "Payment received",
    body:
      "Invoice INV-1048 was marked as paid.",
    read: false,
    date: "Today",
  },
  {
    id: "N-3",
    title: "Doctor availability",
    body:
      "Dr. Maria Joseph is currently in surgery.",
    read: true,
    date: "Yesterday",
  },
];

/* =========================================================
   LOCAL STORAGE HELPER
========================================================= */

function useStored<T>(
  key: string,
  seed: T
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored =
        localStorage.getItem(key);

      return stored
        ? JSON.parse(stored)
        : seed;
    } catch {
      return seed;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(value)
      );
    } catch {
      // Ignore localStorage errors
    }
  }, [key, value]);

  return [value, setValue] as const;
}

/* =========================================================
   CONTEXT
========================================================= */

const C =
  createContext<HMSState | null>(null);

/* =========================================================
   PROVIDER
========================================================= */

export function HMSProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [patients, setPatients] =
    useStored<Patient[]>(
      "hms_patients",
      seedPatients
    );

  const [doctors, setDoctors] =
    useStored<Doctor[]>(
      "hms_doctors",
      seedDoctors
    );

  const [appointments, setAppointments] =
    useState<Appointment[]>([]);

  const [prescriptions, setPrescriptions] =
    useStored<Prescription[]>(
      "hms_prescriptions",
      seedPrescriptions
    );

  const [bills, setBills] =
    useStored<Bill[]>(
      "hms_bills",
      seedBills
    );

  /*
   * Records are now backend-driven.
   * No seed/localStorage records are used.
   */
  const [records, setRecords] =
    useState<RecordItem[]>([]);

  const [messages, setMessages] =
    useStored<Message[]>(
      "hms_messages",
      seedMessages
    );

  const [notifications, setNotifications] =
    useStored<Notification[]>(
      "hms_notifications",
      seedNotifications
    );

  const [settings, setSettings] =
    useStored<Settings>(
      "hms_settings",
      defaults
    );

  /* =======================================================
     LOAD BACKEND DATA
  ======================================================= */

  useEffect(() => {
    let mounted = true;

    async function loadBackendData() {
      /* ---------------- PATIENTS ---------------- */

      try {
        const backendPatients =
          await apiFetch<Patient[]>(
            "/patient/"
          );

        if (mounted) {
          setPatients(backendPatients);
        }
      } catch (error) {
        console.error(
          "Failed to load patients from backend:",
          error
        );
      }

      /* ---------------- DOCTORS ---------------- */

      try {
        const backendDoctors =
          await apiFetch<Doctor[]>(
            "/doctor/"
          );

        if (mounted) {
          setDoctors(backendDoctors);
        }
      } catch (error) {
        console.error(
          "Failed to load doctors from backend:",
          error
        );
      }

      /* ---------------- APPOINTMENTS ---------------- */

      try {
        const backendAppointments =
          await apiFetch<Appointment[]>(
            "/appoinment"
          );

        if (mounted) {
          setAppointments(
            backendAppointments
          );
        }
      } catch (error) {
        console.error(
          "Failed to load appointments from backend:",
          error
        );

        if (mounted) {
          setAppointments([]);
        }
      }

      /* ---------------- MEDICAL RECORDS ---------------- */

      try {
        const backendRecords =
          await apiFetch<any[]>(
            "/record"
          );

        if (mounted) {
          const normalizedRecords: RecordItem[] =
            backendRecords.map((record) => ({
              id: record.id,
              patient: record.patient_name ?? `Patient #${Number(record.patient)}`,
              doctor: record.doctor_name ?? `Doctor #${Number(record.doctor)}`,
              patientId: Number(record.patient),
              doctorId: Number(record.doctor),
              appointmentId: Number(record.appoinment),
              date: record.Date ?? "",
            }));

          setRecords(normalizedRecords);
        }
      } catch (error) {
        console.error(
          "Failed to load medical records from backend:",
          error
        );

        if (mounted) {
          setRecords([]);
        }
      }
    }

    try {
      localStorage.removeItem(
        "hms_appointments"
      );
    } catch {
      // Ignore localStorage errors
    }

    loadBackendData();

    return () => {
      mounted = false;
    };
  }, [setPatients, setDoctors]);

  /* =======================================================
     CONTEXT VALUE
  ======================================================= */

  const value = useMemo<HMSState>(
    () => ({
      patients,
      doctors,
      appointments,
      prescriptions,
      bills,
      records,
      messages,
      notifications,
      settings,

      /* ===================================================
         PATIENTS
      =================================================== */

      addPatient: async (p) => {
        const newPatient =
          await apiFetch<Patient>(
            "/patient/",
            {
              method: "POST",
              body: JSON.stringify(p),
            }
          );

        setPatients((current) => [
          ...current,
          newPatient,
        ]);
      },

      updatePatient: async (
        id,
        p
      ) => {
        const updatedPatient =
          await apiFetch<Patient>(
            `/patient/${id}/`,
            {
              method: "PUT",
              body: JSON.stringify(p),
            }
          );

        setPatients((current) =>
          current.map((patient) =>
            String(patient.id) === String(id)
              ? updatedPatient
              : patient
          )
        );
      },

      deletePatient: async (
        id
      ) => {
        await apiFetch(
          `/patient/${id}/`,
          {
            method: "DELETE",
          }
        );

        setPatients((current) =>
          current.filter(
            (patient) =>
              String(patient.id) !==
              String(id)
          )
        );
      },

      /* ===================================================
         DOCTORS
      =================================================== */

      addDoctor: async (d) => {
        console.log(
          "HMS ADD DOCTOR DATA:",
          JSON.stringify(
            d,
            null,
            2
          )
        );

        const newDoctor =
          await apiFetch<Doctor>(
            "/doctor/",
            {
              method: "POST",
              body: JSON.stringify(d),
            }
          );

        setDoctors((current) => [
          ...current,
          newDoctor,
        ]);
      },

      updateDoctor: async (
        id,
        d
      ) => {
        console.log(
          "HMS UPDATE DOCTOR DATA:",
          JSON.stringify(
            d,
            null,
            2
          )
        );

        const updatedDoctor =
          await apiFetch<Doctor>(
            `/doctor/${id}/`,
            {
              method: "PUT",
              body: JSON.stringify(d),
            }
          );

        setDoctors((current) =>
          current.map((doctor) =>
            String(doctor.id) === String(id)
              ? updatedDoctor
              : doctor
          )
        );
      },

      deleteDoctor: async (
        id
      ) => {
        await apiFetch(
          `/doctor/${id}/`,
          {
            method: "DELETE",
          }
        );

        setDoctors((current) =>
          current.filter(
            (doctor) =>
              String(doctor.id) !==
              String(id)
          )
        );
      },

      /* ===================================================
         APPOINTMENTS
      =================================================== */

      addAppointment: async (a) => {
        try {
          const newAppointment =
            await apiFetch<Appointment>(
              "/appoinment",
              {
                method: "POST",
                body: JSON.stringify({
                  Patient: a.Patient,
                  Doctor: a.Doctor,
                  Status: a.Status,
                }),
              }
            );

          setAppointments(
            (current) => [
              ...current,
              newAppointment,
            ]
          );
        } catch (error) {
          console.error(
            "Failed to add appointment:",
            error
          );

          throw error;
        }
      },

      updateAppointment: async (
        id,
        a
      ) => {
        try {
          const updatedAppointment =
            await apiFetch<Appointment>(
              `/appoinment/${id}/`,
              {
                method: "PUT",
                body: JSON.stringify({
                  ...(a.Patient !== undefined && {
                    Patient: a.Patient,
                  }),
                  ...(a.Doctor !== undefined && {
                    Doctor: a.Doctor,
                  }),
                  ...(a.Status !== undefined && {
                    Status: a.Status,
                  }),
                }),
              }
            );

          setAppointments(
            (current) =>
              current.map(
                (appointment) =>
                  Number(
                    appointment.id
                  ) === Number(id)
                    ? updatedAppointment
                    : appointment
              )
          );
        } catch (error) {
          console.error(
            "Failed to update appointment:",
            error
          );

          throw error;
        }
      },

      deleteAppointment: async (
        id
      ) => {
        try {
          await apiFetch(
            `/appoinment/${id}/`,
            {
              method: "DELETE",
            }
          );

          setAppointments(
            (current) =>
              current.filter(
                (appointment) =>
                  Number(
                    appointment.id
                  ) !== Number(id)
              )
          );
        } catch (error) {
          console.error(
            "Failed to delete appointment:",
            error
          );

          throw error;
        }
      },

      /* ===================================================
         PRESCRIPTIONS
      =================================================== */

      addPrescription: (p) =>
        setPrescriptions(
          (current) => [
            ...current,
            {
              ...p,
              id: `RX-${Date.now()}`,
            },
          ]
        ),

      /* ===================================================
         BILLING
      =================================================== */

      addBill: (b) =>
        setBills(
          (current) => [
            ...current,
            {
              ...b,
              id: `INV-${Date.now()}`,
            },
          ]
        ),

      /* ===================================================
         MEDICAL RECORDS
      =================================================== */

      addRecord: async (r) => {
        const patientId = Number(r.patient);
        const doctorId = Number(r.doctor);
        const appointmentId = Number(r.appointment);

        if (!Number.isInteger(patientId) || patientId <= 0) {
          throw new Error("Please select a valid patient.");
        }

        if (!Number.isInteger(doctorId) || doctorId <= 0) {
          throw new Error("Please select a valid doctor.");
        }

        if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
          throw new Error("Please select a valid appointment.");
        }

        const selectedAppointment = appointments.find(
          (appointment: any) => Number(appointment.id) === appointmentId
        );

        if (!selectedAppointment) {
          throw new Error("Selected appointment was not found.");
        }

        if (
          Number(selectedAppointment.Patient) !== patientId ||
          Number(selectedAppointment.Doctor) !== doctorId
        ) {
          throw new Error(
            "The selected appointment does not belong to this patient and doctor."
          );
        }

        const payload = {
          patient: patientId,
          doctor: doctorId,
          appoinment: appointmentId,
        };

        console.log(
          "HMS ADD RECORD PAYLOAD:",
          JSON.stringify(payload, null, 2)
        );

        const newRecord = await apiFetch<any>("/record", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        const normalizedRecord: RecordItem = {
          id: newRecord.id,
          patient: newRecord.patient_name ?? `Patient #${patientId}`,
          doctor: newRecord.doctor_name ?? `Doctor #${doctorId}`,
          patientId: Number(newRecord.patient ?? patientId),
          doctorId: Number(newRecord.doctor ?? doctorId),
          appointmentId: Number(newRecord.appoinment ?? appointmentId),
          date: newRecord.Date ?? "",
        };

        setRecords((current) => [...current, normalizedRecord]);
      },

      updateRecord: async (id, r) => {
        const existingRecord = records.find(
          (record) => String(record.id) === String(id)
        );

        if (!existingRecord) {
          throw new Error("Medical record not found.");
        }

        const patientId =
          r.patient !== undefined ? Number(r.patient) : existingRecord.patientId;
        const doctorId =
          r.doctor !== undefined ? Number(r.doctor) : existingRecord.doctorId;
        const appointmentId =
          r.appointment !== undefined
            ? Number(r.appointment)
            : existingRecord.appointmentId;

        if (!Number.isInteger(patientId) || patientId <= 0) {
          throw new Error("Please select a valid patient.");
        }

        if (!Number.isInteger(doctorId) || doctorId <= 0) {
          throw new Error("Please select a valid doctor.");
        }

        if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
          throw new Error("Please select a valid appointment.");
        }

        const selectedAppointment = appointments.find(
          (appointment: any) => Number(appointment.id) === appointmentId
        );

        if (!selectedAppointment) {
          throw new Error("Selected appointment was not found.");
        }

        if (
          Number(selectedAppointment.Patient) !== patientId ||
          Number(selectedAppointment.Doctor) !== doctorId
        ) {
          throw new Error(
            "The selected appointment does not belong to this patient and doctor."
          );
        }

        const payload = {
          patient: patientId,
          doctor: doctorId,
          appoinment: appointmentId,
        };

        const updatedRecord = await apiFetch<any>(`/record/${id}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        const normalizedRecord: RecordItem = {
          id: updatedRecord.id ?? id,
          patient: updatedRecord.patient_name ?? existingRecord.patient,
          doctor: updatedRecord.doctor_name ?? existingRecord.doctor,
          patientId: Number(updatedRecord.patient ?? patientId),
          doctorId: Number(updatedRecord.doctor ?? doctorId),
          appointmentId: Number(updatedRecord.appoinment ?? appointmentId),
          date: updatedRecord.Date ?? existingRecord.date,
        };

        setRecords((current) =>
          current.map((record) =>
            String(record.id) === String(id) ? normalizedRecord : record
          )
        );
      },

      deleteRecord: async (
        id
      ) => {
        await apiFetch(
          `/record/${id}/`,
          {
            method: "DELETE",
          }
        );

        setRecords((current) =>
          current.filter(
            (record) =>
              String(record.id) !==
              String(id)
          )
        );
      },

      /* ===================================================
         MESSAGES
      =================================================== */

      sendMessage: (m) =>
        setMessages(
          (current) => [
            {
              ...m,
              id: `MSG-${Date.now()}`,
              read: false,
              date: "Just now",
            },
            ...current,
          ]
        ),

      /* ===================================================
         NOTIFICATIONS
      =================================================== */

      markAllNotificationsRead:
        () =>
          setNotifications(
            (current) =>
              current.map(
                (notification) => ({
                  ...notification,
                  read: true,
                })
              )
          ),

      /* ===================================================
         SETTINGS
      =================================================== */

      saveSettings: (s) =>
        setSettings(s),

      /* ===================================================
         RESET
      =================================================== */

      resetData: () => {
        setPatients(seedPatients);
        setDoctors(seedDoctors);
        setAppointments([]);

        try {
          localStorage.removeItem(
            "hms_appointments"
          );
        } catch {
          // Ignore localStorage errors
        }

        setPrescriptions(
          seedPrescriptions
        );

        setBills(seedBills);

        /*
         * Records are backend-driven,
         * so reset only clears the UI state.
         */
        setRecords([]);

        setMessages(seedMessages);

        setNotifications(
          seedNotifications
        );

        setSettings(defaults);
      },
    }),
    [
      patients,
      doctors,
      appointments,
      prescriptions,
      bills,
      records,
      messages,
      notifications,
      settings,
      setPatients,
      setDoctors,
      setPrescriptions,
      setBills,
      setMessages,
      setNotifications,
      setSettings,
    ]
  );

  return (
    <C.Provider value={value}>
      {children}
    </C.Provider>
  );
}

/* =========================================================
   HOOK
========================================================= */

export function useHMS() {
  const context = useContext(C);

  if (!context) {
    throw new Error(
      "useHMS must be used inside HMSProvider"
    );
  }

  return context;
}

export type {
  Prescription,
  Bill,
  Message,
  Notification,
  Settings,
  HMSState,
};