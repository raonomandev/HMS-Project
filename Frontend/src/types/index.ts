export type Patient = {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female";
  phone: string;
  email: string;
  condition: string;
  status: "Active" | "Recovered" | "Critical";
};

export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  department: string;
  experience: string;
  availability: string;
};

export type Appointment = {
  id: string;
  patient: string;
  doctor: string;
  department: string;
  date: string;
  time: string;
  status: "Confirmed" | "Pending" | "Completed" | "Cancelled";
};

export type NavItem = {
  label: string;
  path: string;
  icon: string;
};