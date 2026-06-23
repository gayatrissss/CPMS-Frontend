import { Routes, Route } from "react-router-dom";
import AdminDashboard from "../pages/AdminDashboard";
import Departments from "../pages/admin/Departments";
import AdminProjects from "../pages/admin/AdminProjects";

function AdminRoutes() {
  return (
    <Routes>
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
      <Route path="/departments" element={<Departments />} />
      <Route path="/projects" element={<AdminProjects />} />
    </Routes>
  );
}

export default AdminRoutes;
