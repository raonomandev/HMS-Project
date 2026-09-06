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
  id: string | number;
  patient: string;
  medication: string;
  dosage: string;
  doctor: string;
  issued: string;
  status: "Active" | "Completed";
  patientId: number;
  doctorId: number;
  appointmentId: number;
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

  addPrescription: (p: {
    patient: number;
    doctor: number;
    appointment: number;
    Medication: string;
    Dosage: string;
  }) => Promise<void>;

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

  /*
   * Prescriptions are backend-driven.
   * No mock/localStorage prescriptions are used.
   */
  const [prescriptions, setPrescriptions] =
    useState<Prescription[]>([]);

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
      let loadedPatients = patients;
      let loadedDoctors = doctors;

      /* ---------------- PATIENTS ---------------- */

      try {
        const backendPatients =
          await apiFetch<Patient[]>("/patient/");

        loadedPatients = backendPatients;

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
          await apiFetch<Doctor[]>("/doctor/");

        loadedDoctors = backendDoctors;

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
          await apiFetch<Appointment[]>("/appoinment");

        if (mounted) {
          setAppointments(backendAppointments);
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

      /* ---------------- PRESCRIPTIONS ---------------- */

      try {
        const backendPrescriptions =
          await apiFetch<any[]>("/prescription");

        if (mounted) {
          const normalizedPrescriptions: Prescription[] =
            backendPrescriptions.map((prescription) => {
              const patientId = Number(prescription.patient);
              const doctorId = Number(prescription.doctor);

              const patient = loadedPatients.find(
                (item: any) =>
                  Number(item.id) === patientId
              );

              const doctor = loadedDoctors.find(
                (item: any) =>
                  Number(item.id) === doctorId
              );

              return {
                id: prescription.id,
                patient:
                  prescription.patient_name ??
                  patient?.name ??
                  patient?.name ??
                  `Patient #${patientId}`,
                medication:
                  prescription.Medication ?? "",
                dosage:
                  prescription.Dosage ?? "",
                doctor:
                  prescription.doctor_name ??
                  doctor?.Doctor_Name ??
                  doctor?.Doctor_Name ??
                  `Doctor #${doctorId}`,
                issued:
                  prescription.Date ?? "",
                status:
                  Boolean(prescription.status)
                    ? "Active"
                    : "Completed",
                patientId,
                doctorId,
                appointmentId: Number(prescription.appoinment),
              };
            });

          setPrescriptions(normalizedPrescriptions);
        }
      } catch (error) {
        console.error(
          "Failed to load prescriptions from backend:",
          error
        );

        if (mounted) {
          setPrescriptions([]);
        }
      }

      /* ---------------- MEDICAL RECORDS ---------------- */

      try {
        const backendRecords =
          await apiFetch<any[]>("/record");

        if (mounted) {
          const normalizedRecords: RecordItem[] =
            backendRecords.map((record) => ({
              id: record.id,
              patient:
                record.patient_name ??
                `Patient #${Number(record.patient)}`,
              doctor:
                record.doctor_name ??
                `Doctor #${Number(record.doctor)}`,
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
      localStorage.removeItem("hms_appointments");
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

      addPrescription: async (p) => {
        const patientId = Number(p.patient);
        const doctorId = Number(p.doctor);
        const appointmentId = Number(p.appointment);

        if (!Number.isInteger(patientId) || patientId <= 0) {
          throw new Error("Please select a valid patient.");
        }

        if (!Number.isInteger(doctorId) || doctorId <= 0) {
          throw new Error("Please select a valid doctor.");
        }

        if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
          throw new Error("Please select a valid appointment.");
        }

        if (!p.Medication) {
          throw new Error("Please select a medication.");
        }

        if (!p.Dosage) {
          throw new Error("Please select a dosage.");
        }

        const selectedPatient = patients.find(
          (patient: any) =>
            Number(patient.id) === patientId
        );

        const selectedDoctor = doctors.find(
          (doctor: any) =>
            Number(doctor.id) === doctorId
        );

        const selectedAppointment = appointments.find(
          (appointment: any) =>
            Number(appointment.id) === appointmentId
        );

        if (!selectedPatient) {
          throw new Error("Selected patient was not found.");
        }

        if (!selectedDoctor) {
          throw new Error("Selected doctor was not found.");
        }

        if (!selectedAppointment) {
          throw new Error("Selected appointment was not found.");
        }

        if (
          Number(selectedAppointment.Patient) !== patientId ||
          Number(selectedAppointment.Doctor) !== doctorId
        ) {
          throw new Error(
            "Prescription cannot be created because this appointment does not belong to the selected patient and doctor."
          );
        }

        const payload = {
          patient: patientId,
          doctor: doctorId,
          appoinment: appointmentId,
          Medication: p.Medication,
          Dosage: p.Dosage,
        };

        console.log(
          "HMS ADD PRESCRIPTION PAYLOAD:",
          JSON.stringify(payload, null, 2)
        );

        const newPrescription =
          await apiFetch<any>("/prescription", {
            method: "POST",
            body: JSON.stringify(payload),
          });

        const patientRecord = selectedPatient as any;
        const doctorRecord = selectedDoctor as any;

        const normalizedPrescription: Prescription = {
          id: newPrescription.id,
          patient:
            newPrescription.patient_name ??
            patientRecord.name ??
            patientRecord.Patient_Name ??
            `Patient #${patientId}`,
          medication:
            newPrescription.Medication ??
            p.Medication,
          dosage:
            newPrescription.Dosage ??
            p.Dosage,
          doctor:
            newPrescription.doctor_name ??
            doctorRecord.Doctor_Name ??
            doctorRecord.name ??
            `Doctor #${doctorId}`,
          issued:
            newPrescription.Date ??
            "",
          status:
            Boolean(newPrescription.status)
              ? "Active"
              : "Completed",
          patientId:
            Number(newPrescription.patient ?? patientId),
          doctorId:
            Number(newPrescription.doctor ?? doctorId),
          appointmentId:
            Number(
              newPrescription.appoinment ??
              appointmentId
            ),
        };

        setPrescriptions((current) => [
          normalizedPrescription,
          ...current,
        ]);
      },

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

        setPrescriptions([]);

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