import { NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "../styles/adminSidebar.css";

function AdminSidebar() {
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [showReports, setShowReports] = useState(false);
  const [showMaster, setShowMaster] = useState(false); // Master dropdown

  /* ============================== 
     LOAD DYNAMIC DATA FROM LOCAL STORAGE 
  ============================== */
  const [departments, setDepartments] = useState([]);
  const [, setProjects] = useState([]);

  useEffect(() => {
  const handleStorageChange = () => {
    const savedProjects = localStorage.getItem("adminProjects");
    setProjects(savedProjects ? JSON.parse(savedProjects) : []);

    const savedDepartments = localStorage.getItem("departments");
    setDepartments(savedDepartments ? JSON.parse(savedDepartments) : []);
  };

  // Run initially
  handleStorageChange();

  // Listen to localStorage changes (optional, for other tabs)
  window.addEventListener("storage", handleStorageChange);
  return () => window.removeEventListener("storage", handleStorageChange);
}, []);

  // Master dropdown links (same as dashboard cards)
  const masterLinks = [
    { label: "Departments", route: "/admin/departments" },
    { label: "Employees", route: "/admin/employees" },
    { label: "Managers", route: "/admin/managers" },
    { label: "Projects", route: "/admin/projects" },
    { label: "Config", route: "/admin/task-master" },
  ];

  // Reports
  const reports = [
    { path: "user-activity", label: "User Activity" },
    { path: "project-progress", label: "Project Progress" },
    { path: "department-performance", label: "Department Performance" },
    { path: "attendance-summary", label: "Attendance Summary" },
    { path: "employee-workload", label: "Employee Workload" },
  ];


  // Audit Logs


  const toggleSidebar = () => setCollapsed(!collapsed);
const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("departments");
  localStorage.removeItem("adminProjects");

  navigate("/admin-login"); // ✅ no refresh
};
  return (
    <div className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}>
      <button className="sidebar-toggle" onClick={toggleSidebar}>
        {collapsed ? "➡️" : "⬅️"}
      </button>

      <h2 className="logo">{!collapsed && "Admin Panel"}</h2>

      <nav>
        {/* Dashboard */}
        <NavLink
          to="/admin-dashboard"
          className={({ isActive }) => (isActive ? "active" : "")}
        >
          📊 {!collapsed && <span>Dashboard</span>}
        </NavLink>

        {/* Departments */}
        {departments.length > 0 && (
          <NavLink
            to="/departments"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            🏢 {!collapsed && <span>Departments</span>}
          </NavLink>
        )}

        {/* Projects */}
        <NavLink
  to="/projects"
  className={({ isActive }) => (isActive ? "active" : "")}
>
  📁 {!collapsed && <span>Tasks</span>}
</NavLink>

        {/* Gantt Chart */}
        <NavLink
          to="/gantt"
          className={({ isActive }) => (isActive ? "active" : "")}
        >
          📈 {!collapsed && <span>Gantt Chart</span>}
        </NavLink>

        {/* Master Section */}
        <div className="sidebar-item" onClick={() => setShowMaster(!showMaster)}>
          🗂️ {!collapsed && <span>Master</span>}
        </div>
        {showMaster && !collapsed && (
          <div className="sidebar-dropdown">
            {masterLinks.map((link) => (
              <NavLink
                key={link.route}
                to={link.route}
                className="sidebar-dropdown-item"
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        )}
        
        {/* Reports */}
        <div
          className="sidebar-item"
          onClick={() => setShowReports(!showReports)}
        >
          📄 {!collapsed && <span>Reports</span>}
        </div>
        {showReports && !collapsed && (
          <div className="sidebar-dropdown">
            {reports.map((report) => (
              <NavLink
                key={report.path}
                to={`/admin/reports/${report.path}`}
                className="sidebar-dropdown-item"
              >
                {report.label}
              </NavLink>
            ))}
          </div>
        )}

        {/* Audit Logs */}
<NavLink
  to="/admin/audit/login"
  className={({ isActive }) => (isActive ? "active" : "")}
>
  📝 {!collapsed && <span>Audit Logs</span>}
</NavLink>

      </nav>
      <div className="sidebar-footer">
  <button className="logout-btn" onClick={handleLogout}>
    🚪 {!collapsed && "Logout"}
  </button>
</div>
    </div>
  );
}

export default AdminSidebar;