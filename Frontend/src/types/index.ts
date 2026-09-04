export type Patient = {
  id: Number;
  name: string;
  age: number;
  gender: "Male" | "Female";
  phone: Number;
  email: string;
  Condition:"Migraine"
    | "Hypertension"
    | "Diabetes"
    | "Cardiac Care"
    | "Asthma"
    | "Back Pain";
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
  id: number;
  Patient: number;
  Doctor: number;
  Date: string;
  Status: boolean;
};
export type NavItem = {
  label: string;
  path: string;
  icon: string;
};