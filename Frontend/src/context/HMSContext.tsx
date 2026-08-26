import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { appointments as seedAppointments, doctors as seedDoctors, patients as seedPatients } from "../data/mock";
import type { Appointment, Doctor, Patient } from "../types";

type Prescription = { id:string; patient:string; medication:string; dosage:string; doctor:string; issued:string; status:"Active"|"Completed"; };
type Bill = { id:string; patient:string; amount:number; date:string; status:"Paid"|"Pending"; };
type RecordItem = { id:string; patient:string; type:string; diagnosis:string; doctor:string; date:string; notes:string; };
type Message = { id:string; from:string; subject:string; body:string; read:boolean; date:string; };
type Notification = { id:string; title:string; body:string; read:boolean; date:string; };
type Settings = { hospitalName:string; adminName:string; email:string; phone:string; timezone:string; emailAlerts:boolean; appointmentAlerts:boolean; darkMode:boolean; };

type HMSState = {
 patients: Patient[]; doctors: Doctor[]; appointments: Appointment[]; prescriptions: Prescription[]; bills: Bill[]; records: RecordItem[]; messages: Message[]; notifications: Notification[]; settings: Settings;
 addPatient:(p:Omit<Patient,"id">)=>void; updatePatient:(id:string,p:Partial<Patient>)=>void; deletePatient:(id:string)=>void;
 addDoctor:(d:Omit<Doctor,"id">)=>void; updateDoctor:(id:string,d:Partial<Doctor>)=>void; deleteDoctor:(id:string)=>void;
 addAppointment:(a:Omit<Appointment,"id">)=>void; updateAppointment:(id:string,a:Partial<Appointment>)=>void; deleteAppointment:(id:string)=>void;
 addPrescription:(p:Omit<Prescription,"id">)=>void; addBill:(b:Omit<Bill,"id">)=>void; addRecord:(r:Omit<RecordItem,"id">)=>void;
 sendMessage:(m:Omit<Message,"id"|"read"|"date">)=>void; markAllNotificationsRead:()=>void; saveSettings:(s:Settings)=>void; resetData:()=>void;
};
const defaults = {hospitalName:"MediFlow Hospital",adminName:"Noman",email:"admin@mediflow.local",phone:"+92 300 0000000",timezone:"Asia/Karachi",emailAlerts:true,appointmentAlerts:true,darkMode:false};
const seedPrescriptions:Prescription[] = seedPatients.slice(0,5).map((p,i)=>({id:`RX-${700+i}`,patient:p.name,medication:["Amoxicillin","Metformin","Sumatriptan","Aspirin","Salbutamol"][i],dosage:["500mg · 2/day","850mg · 2/day","50mg · 1/day","75mg · 1/day","100mcg · 2/day"][i],doctor:seedDoctors[i%seedDoctors.length].name,issued:`Aug ${8-i}, 2026`,status:"Active"}));
const seedBills:Bill[]=[{id:"INV-1048",patient:"Ayesha Khan",amount:420,date:"Aug 08, 2026",status:"Paid"},{id:"INV-1047",patient:"Ahmed Raza",amount:285.5,date:"Aug 08, 2026",status:"Pending"},{id:"INV-1046",patient:"Usman Tariq",amount:1240,date:"Aug 07, 2026",status:"Paid"},{id:"INV-1045",patient:"Sara Ali",amount:180,date:"Aug 07, 2026",status:"Paid"}];
const seedRecords:RecordItem[]=seedPatients.map((p,i)=>({id:`MR-${900+i}`,patient:p.name,type:"Consultation",diagnosis:p.condition,doctor:seedDoctors[i%seedDoctors.length].name,date:`2026-08-${String(8-i).padStart(2,"0")}`,notes:"Clinical notes available for review."}));
const seedMessages:Message[]=[{id:"MSG-1",from:"Dr. Sarah Ahmed",subject:"Cardiology rounds",body:"Please review today's cardiology schedule before rounds.",read:false,date:"Today"},{id:"MSG-2",from:"Nursing Desk",subject:"Ward update",body:"Ward 2 has two discharges scheduled this afternoon.",read:true,date:"Yesterday"}];
const seedNotifications:Notification[]=[{id:"N-1",title:"New appointment",body:"Ayesha Khan has an appointment at 09:30 AM.",read:false,date:"Today"},{id:"N-2",title:"Payment received",body:"Invoice INV-1048 was marked as paid.",read:false,date:"Today"},{id:"N-3",title:"Doctor availability",body:"Dr. Maria Joseph is currently in surgery.",read:true,date:"Yesterday"}];
function useStored<T>(key:string, seed:T){ const [value,setValue]=useState<T>(()=>{try{const x=localStorage.getItem(key);return x?JSON.parse(x):seed}catch{return seed}}); useEffect(()=>{localStorage.setItem(key,JSON.stringify(value))},[key,value]); return [value,setValue] as const; }
const C=createContext<HMSState|null>(null);
export function HMSProvider({children}:{children:ReactNode}){
 const [patients,setPatients]=useStored("hms_patients",seedPatients); const [doctors,setDoctors]=useStored("hms_doctors",seedDoctors); const [appointments,setAppointments]=useStored("hms_appointments",seedAppointments); const [prescriptions,setPrescriptions]=useStored("hms_prescriptions",seedPrescriptions); const [bills,setBills]=useStored("hms_bills",seedBills); const [records,setRecords]=useStored("hms_records",seedRecords); const [messages,setMessages]=useStored("hms_messages",seedMessages); const [notifications,setNotifications]=useStored("hms_notifications",seedNotifications); const [settings,setSettings]=useStored("hms_settings",defaults);
 const next=(prefix:string,items:{id:string}[])=>`${prefix}-${Math.max(0,...items.map(x=>Number(x.id.split("-")[1])||0))+1}`;
 const value=useMemo<HMSState>(()=>({patients,doctors,appointments,prescriptions,bills,records,messages,notifications,settings,
  addPatient:p=>setPatients(x=>[...x,{...p,id:next("PT",x)}]), updatePatient:(id,p)=>setPatients(x=>x.map(a=>a.id===id?{...a,...p}:a)), deletePatient:id=>setPatients(x=>x.filter(a=>a.id!==id)),
  addDoctor:d=>setDoctors(x=>[...x,{...d,id:next("DR",x)}]), updateDoctor:(id,d)=>setDoctors(x=>x.map(a=>a.id===id?{...a,...d}:a)), deleteDoctor:id=>setDoctors(x=>x.filter(a=>a.id!==id)),
  addAppointment:a=>setAppointments(x=>[...x,{...a,id:next("AP",x)}]), updateAppointment:(id,a)=>setAppointments(x=>x.map(v=>v.id===id?{...v,...a}:v)), deleteAppointment:id=>setAppointments(x=>x.filter(a=>a.id!==id)),
  addPrescription:p=>setPrescriptions(x=>[...x,{...p,id:next("RX",x)}]), addBill:b=>setBills(x=>[...x,{...b,id:next("INV",x)}]), addRecord:r=>setRecords(x=>[...x,{...r,id:next("MR",x)}]),
  sendMessage:m=>setMessages(x=>[{...m,id:next("MSG",x),read:false,date:"Just now"},...x]), markAllNotificationsRead:()=>setNotifications(x=>x.map(n=>({...n,read:true}))), saveSettings:s=>setSettings(s),
  resetData:()=>{setPatients(seedPatients);setDoctors(seedDoctors);setAppointments(seedAppointments);setPrescriptions(seedPrescriptions);setBills(seedBills);setRecords(seedRecords);setMessages(seedMessages);setNotifications(seedNotifications);setSettings(defaults)}
 }),[patients,doctors,appointments,prescriptions,bills,records,messages,notifications,settings]);
 return <C.Provider value={value}>{children}</C.Provider>;
}
export function useHMS(){const c=useContext(C);if(!c)throw new Error("useHMS must be used inside HMSProvider");return c;}
export type { Prescription, Bill, RecordItem, Message, Notification, Settings };
