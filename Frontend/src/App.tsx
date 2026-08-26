import { Routes, Route } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Appointments from "./pages/Appointments";
import Records from "./pages/Records";
import Prescriptions from "./pages/Prescriptions";
import Billing from "./pages/Billing";
import SimplePage from "./pages/SimplePage";

export default function App() {
  return <Routes>
    <Route element={<AppLayout/>}>
      <Route path="/" element={<Dashboard/>}/>
      <Route path="/patients" element={<Patients/>}/>
      <Route path="/doctors" element={<Doctors/>}/>
      <Route path="/appointments" element={<Appointments/>}/>
      <Route path="/records" element={<Records/>}/>
      <Route path="/prescriptions" element={<Prescriptions/>}/>
      <Route path="/billing" element={<Billing/>}/>
      <Route path="/messages" element={<SimplePage type="Messages"/>}/>
      <Route path="/notifications" element={<SimplePage type="Notifications"/>}/>
      <Route path="/settings" element={<SimplePage type="Settings"/>}/>
    </Route>
  </Routes>;
}