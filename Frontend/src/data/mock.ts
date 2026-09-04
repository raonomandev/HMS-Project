import type { Appointment, Doctor, Patient } from "../types";

/*
 * Legacy mock data.
 *
 * The live Patient, Doctor and Appointment pages use Django through
 * HMSContext. These records are retained only because other legacy
 * parts of the frontend still import mock data.
 *
 * The current TypeScript interfaces are backend-shaped, while these
 * old mock records are UI-shaped. The casts below keep this legacy
 * file from producing TypeScript errors without changing the live
 * Patient/Doctor/Appointment types.
 */

export const patients =
  [
    { id: "PT-1001", name: "Ayesha Khan", age: 29, gender: "Female", phone: "+92 300 1234567", email: "ayesha@example.com", condition: "Migraine", Condition: "Migraine", status: "Active" },
    { id: "PT-1002", name: "Ahmed Raza", age: 41, gender: "Male", phone: "+92 301 4567890", email: "ahmed@example.com", condition: "Hypertension", Condition: "Hypertension", status: "Active" },
    { id: "PT-1003", name: "Sara Ali", age: 34, gender: "Female", phone: "+92 302 7788990", email: "sara@example.com", condition: "Diabetes", Condition: "Diabetes", status: "Recovered" },
    { id: "PT-1004", name: "Usman Tariq", age: 52, gender: "Male", phone: "+92 303 1122334", email: "usman@example.com", condition: "Cardiac Care", Condition: "Cardiac Care", status: "Critical" },
    { id: "PT-1005", name: "Hina Malik", age: 26, gender: "Female", phone: "+92 304 8899001", email: "hina@example.com", condition: "Asthma", Condition: "Asthma", status: "Active" },
    { id: "PT-1006", name: "Bilal Ahmed", age: 38, gender: "Male", phone: "+92 305 5544332", email: "bilal@example.com", condition: "Back Pain", Condition: "Back Pain", status: "Active" },
  ] as unknown as Patient[];

export const doctors =
  [
    { id: "DR-201", name: "Dr. Sarah Ahmed", Doctor_Name: "Dr. Sarah Ahmed", specialty: "Cardiologist", department: "Cardiology", experience: "12 years", availability: "Available" },
    { id: "DR-202", name: "Dr. Hamza Khan", Doctor_Name: "Dr. Hamza Khan", specialty: "Neurologist", department: "Neurology", experience: "9 years", availability: "Available" },
    { id: "DR-203", name: "Dr. Maria Joseph", Doctor_Name: "Dr. Maria Joseph", specialty: "Pediatrician", department: "Pediatrics", experience: "7 years", availability: "In Surgery" },
    { id: "DR-204", name: "Dr. Omar Farooq", Doctor_Name: "Dr. Omar Farooq", specialty: "Orthopedic", department: "Orthopedics", experience: "11 years", availability: "Available" },
    { id: "DR-205", name: "Dr. Fatima Noor", Doctor_Name: "Dr. Fatima Noor", specialty: "Dermatologist", department: "Dermatology", experience: "6 years", availability: "Available" },
  ] as unknown as Doctor[];

/*
 * Appointments are NOT used as the live appointment source anymore.
 * HMSContext loads appointments directly from Django.
 * This export is retained only for legacy imports.
 */
export const appointments =
  [
    { id: "AP-501", patient: "Ayesha Khan", doctor: "Dr. Sarah Ahmed", department: "Cardiology", date: "Today", time: "09:30 AM", status: "Confirmed" },
    { id: "AP-502", patient: "Ahmed Raza", doctor: "Dr. Hamza Khan", department: "Neurology", date: "Today", time: "10:15 AM", status: "Pending" },
    { id: "AP-503", patient: "Hina Malik", doctor: "Dr. Omar Farooq", department: "Orthopedics", date: "Today", time: "11:00 AM", status: "Confirmed" },
    { id: "AP-504", patient: "Sara Ali", doctor: "Dr. Fatima Noor", department: "Dermatology", date: "Tomorrow", time: "02:30 PM", status: "Completed" },
  ] as unknown as Appointment[];
