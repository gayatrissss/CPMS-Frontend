import "../styles/adminDashboard.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { API } from "../utils/api"; // <-- Import your API instance

// ========================
// Center Text Plugin
// ========================
const centerTextPlugin = {
  id: "centerText",
  beforeDraw(chart) {
    const { ctx } = chart;
    ctx.save();
    ctx.font = "bold 18px sans-serif";
    ctx.fillStyle = "#333";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.restore();
  }
};

ChartJS.register(ArcElement, Tooltip, Legend, centerTextPlugin);

function AdminDashboard() {
  const navigate = useNavigate();

  const [, setSearchData] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalDepartments: 0,
  });
  // eslint-disable-next-line no-unused-vars
  const [departments, setDepartments] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
const [showNotification, setShowNotification] = useState(false);
  useEffect(() => {
    // ------------------ Fetch Stats ------------------
    const fetchStats = async () => {
      try {
        const { data } = await API.get("/dashboard/stats");
        setStats({
          totalUsers: data.totalUsers,
          totalProjects: data.totalProjects,
          activeProjects: data.activeProjects,
          completedProjects: data.completedProjects,
          totalDepartments: data.totalDepartments || 0,
        });
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };
    
    // ------------------ Fetch Departments ------------------
    const fetchDepartments = async () => {
      try {
        const { data } = await API.get("/departments");
        setDepartments(data);
        return data;
      } catch (err) {
        console.error("Error fetching departments:", err);
        return [];
      }
    };

    // ------------------ Fetch Employees / Managers ------------------
    const fetchUsersByRole = async (role) => {
      try {
        const { data } = await API.get("/auth/users");
        return data.filter((u) => u.role === role);
      } catch (err) {
        console.error(`Error fetching ${role}s:`, err);
        return [];
      }
    };

    // ------------------ Fetch Projects ------------------
    const fetchProjects = async () => {
      try {
        const { data } = await API.get("/projects");
        return data;
      } catch (err) {
        console.error("Error fetching projects:", err);
        return [];
      }
    };

    // ------------------ Load Search Data ------------------
    const loadSearchData = async () => {
      const [depts, employees, managers, projects] = await Promise.all([
        fetchDepartments(),
        fetchUsersByRole("employee"),
        fetchUsersByRole("manager"),
        fetchProjects(),
      ]);

      const departmentResults = depts.map((d) => ({
        type: "Department",
        label: d.name,
        route: `/admin/departments?search=${encodeURIComponent(d.name)}`,
      }));

      const employeeResults = employees.map((e) => ({
        type: "Employee",
        label: e.name,
        route: `/admin/employees?search=${encodeURIComponent(e.name)}`,
      }));

      const managerResults = managers.map((m) => ({
        type: "Manager",
        label: m.name,
        route: `/admin/managers?search=${encodeURIComponent(m.name)}`,
      }));

      const projectResults = projects.map((p) => ({
        type: "Project",
        label: p.title,
        route: `/admin/projects?search=${encodeURIComponent(p.title)}`,
      }));

      setSearchData([
        ...departmentResults,
        ...employeeResults,
        ...managerResults,
        ...projectResults,
      ]);
    };

    fetchStats();
    loadSearchData();
const fetchUnreadNotifications = async () => {
  try {

    const countRes =
      await API.get("/tasks/notifications/unread");

    setUnreadCount(
      countRes.data.unreadCount || 0
    );

    const listRes =
      await API.get("/tasks/notifications/list");

    setNotifications(listRes.data);

  } catch (err) {
    console.error(err);
  }
};

fetchUnreadNotifications();

const notificationInterval = setInterval(() => {
  fetchUnreadNotifications();
}, 5000);
return () => {
  clearInterval(notificationInterval);
};
  }, []);



  return (
    <div className="admin-dashboard">

      {/* ================= PAGE TITLE ================= */}
      <div className="dashboard-top-bar">

  <h1 className="admin-title">
    Admin Dashboard
  </h1>

  <div
  className="notification-wrapper"
  onMouseEnter={() => setShowNotification(true)}
  onMouseLeave={() => setShowNotification(false)}
>

 <div
  className="notification-icon"
  onClick={() => {
    if (notifications.length > 0) {
      navigate(
        `/tasks/${notifications[0].task_id}/discussion`
      );
    }
  }}
>
    🔔

    {unreadCount > 0 && (
      <span className="notification-badge">
        {unreadCount}
      </span>
    )}
  </div>

  {showNotification && (

    <div className="notification-dropdown">

      {notifications.length === 0 ? (

        <div className="notification-empty">
          No unread messages
        </div>

      ) : (

        notifications.map((item) => (

          <div
            key={item.id}
            className="notification-item"
            onClick={() =>
              navigate(
                `/tasks/${item.task_id}/discussion`
              )
            }
          >

            <strong>{item.name}</strong>

            <p>
              {item.comment.length > 45
                ? item.comment.substring(0, 45) + "..."
                : item.comment}
            </p>

            <small>{item.task_title}</small>

          </div>

        ))

      )}

    </div>

  )}

</div>

</div>

      {/* ================= ACTION CARDS ================= */}
     <div className="admin-quick-actions">

  <div
    className="admin-action-card"
    onClick={() => navigate("/admin/departments")}
  >
    <div className="action-icon">🏢</div>
    <h3>Departments</h3>
    <p>Manage all departments</p>
  </div>

  <div
    className="admin-action-card"
    onClick={() => navigate("/admin/employees")}
  >
    <div className="action-icon">👨‍💼</div>
    <h3>Employees</h3>
    <p>Manage employee records</p>
  </div>

  <div
    className="admin-action-card"
    onClick={() => navigate("/admin/managers")}
  >
    <div className="action-icon">🧑‍💻</div>
    <h3>Managers</h3>
    <p>Manage managers</p>
  </div>

  <div
    className="admin-action-card"
    onClick={() => navigate("/admin/projects")}
  >
    <div className="action-icon">📁</div>
    <h3>Projects</h3>
    <p>Manage all projects</p>
  </div>

</div>

      {/* ================= SYSTEM SUMMARY ================= */}
      <h2 className="section-title">System Summary</h2>
      <div className="stats-grid">

  <div className="stat-card users">
    <h4>Total Users</h4>
    <h2>{stats.totalUsers}</h2>
  </div>

  <div className="stat-card projects">
    <h4>Total Projects</h4>
    <h2>{stats.totalProjects}</h2>
  </div>

  <div className="stat-card active">
    <h4>Active Projects</h4>
    <h2>{stats.activeProjects}</h2>
  </div>

  <div className="stat-card completed">
    <h4>Completed</h4>
    <h2>{stats.completedProjects}</h2>
  </div>

  <div className="stat-card departments">
    <h4>Departments</h4>
    <h2>{stats.totalDepartments}</h2>
  </div>

</div>

      <div className="dashboard-bottom">

  <div className="chart-card">

    <h3>System Overview</h3>

    <Pie
      data={{
        labels: [
          "Users",
          "Projects",
          "Active",
          "Completed",
          "Departments",
        ],
        datasets: [
          {
            data: [
              stats.totalUsers,
              stats.totalProjects,
              stats.activeProjects,
              stats.completedProjects,
              stats.totalDepartments,
            ],
            backgroundColor: [
              "#4f46e5",
              "#0ea5e9",
              "#22c55e",
              "#f59e0b",
              "#ef4444",
            ],
          },
        ],
      }}
    />

  </div>

  <div className="overview-card">
    <h3>System Health</h3>

    <div className="overview-item">
      <span>Total Users</span>
      <strong>{stats.totalUsers}</strong>
    </div>

    <div className="overview-item">
      <span>Total Projects</span>
      <strong>{stats.totalProjects}</strong>
    </div>

    <div className="overview-item">
      <span>Active Projects</span>
      <strong>{stats.activeProjects}</strong>
    </div>

    <div className="overview-item">
      <span>Completed Projects</span>
      <strong>{stats.completedProjects}</strong>
    </div>
  </div>

</div>
    </div>
  );
}

export default AdminDashboard;
