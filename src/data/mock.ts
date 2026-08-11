import { Appointment, Doctor, Patient } from "../types";

export const patients: Patient[] = [
  { id: "PT-1001", name: "Ayesha Khan", age: 29, gender: "Female", phone: "+92 300 1234567", email: "ayesha@example.com", condition: "Migraine", status: "Active" },
  { id: "PT-1002", name: "Ahmed Raza", age: 41, gender: "Male", phone: "+92 301 4567890", email: "ahmed@example.com", condition: "Hypertension", status: "Active" },
  { id: "PT-1003", name: "Sara Ali", age: 34, gender: "Female", phone: "+92 302 7788990", email: "sara@example.com", condition: "Diabetes", status: "Recovered" },
  { id: "PT-1004", name: "Usman Tariq", age: 52, gender: "Male", phone: "+92 303 1122334", email: "usman@example.com", condition: "Cardiac Care", status: "Critical" },
  { id: "PT-1005", name: "Hina Malik", age: 26, gender: "Female", phone: "+92 304 8899001", email: "hina@example.com", condition: "Asthma", status: "Active" },
  { id: "PT-1006", name: "Bilal Ahmed", age: 38, gender: "Male", phone: "+92 305 5544332", email: "bilal@example.com", condition: "Back Pain", status: "Active" }
];

export const doctors: Doctor[] = [
  { id: "DR-201", name: "Dr. Sarah Ahmed", specialty: "Cardiologist", department: "Cardiology", experience: "12 years", availability: "Available" },
  { id: "DR-202", name: "Dr. Hamza Khan", specialty: "Neurologist", department: "Neurology", experience: "9 years", availability: "Available" },
  { id: "DR-203", name: "Dr. Maria Joseph", specialty: "Pediatrician", department: "Pediatrics", experience: "7 years", availability: "In Surgery" },
  { id: "DR-204", name: "Dr. Omar Farooq", specialty: "Orthopedic", department: "Orthopedics", experience: "11 years", availability: "Available" },
  { id: "DR-205", name: "Dr. Fatima Noor", specialty: "Dermatologist", department: "Dermatology", experience: "6 years", availability: "Available" }
];

export const appointments: Appointment[] = [
  { id: "AP-501", patient: "Ayesha Khan", doctor: "Dr. Sarah Ahmed", department: "Cardiology", date: "Today", time: "09:30 AM", status: "Confirmed" },
  { id: "AP-502", patient: "Ahmed Raza", doctor: "Dr. Hamza Khan", department: "Neurology", date: "Today", time: "10:15 AM", status: "Pending" },
  { id: "AP-503", patient: "Hina Malik", doctor: "Dr. Omar Farooq", department: "Orthopedics", date: "Today", time: "11:00 AM", status: "Confirmed" },
  { id: "AP-504", patient: "Sara Ali", doctor: "Dr. Fatima Noor", department: "Dermatology", date: "Tomorrow", time: "02:30 PM", status: "Completed" }
];