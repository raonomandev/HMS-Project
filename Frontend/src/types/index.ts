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

export type DoctorStatus =
  | "Available"
  | "On Leave"
  | "In Surgery";

export type Doctor = {
  id: number;
  Doctor_Name: string;
  Age: number;
  Gender: "Male" | "Female";
  Department:
    | "Cardiology"
    | "Dermatology"
    | "Endocrinology"
    | "Neurology"
    | "Oncology"
    | "Anesthesiologists";
  Experience: number;
  Phone: number;
  Status: DoctorStatus;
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