import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_API } from "../../utils/api"; // ✅ Import AUTH_API and BASE
import "../../styles/managerDashboard.css";

function ManagerDashboard() {
  const navigate = useNavigate();

  const [manager, setManager] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [view, setView] = useState("");

  


  /* ================= LOAD DASHBOARD ================= */
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) return navigate("/login");

        // ✅ Use AUTH_API instead of fetch
        const res = await AUTH_API.get("/manager/dashboard");

        const data = res.data;

        setManager(data.manager);
        setEmployees(data.employees || []);
        setProjects(data.projects || []);
      } catch (err) {
        console.error("DASHBOARD ERROR:", err);
      }
    };

    loadDashboard();
  }, [navigate]);

  if (!manager) return null;



 


  return (
  <div className="manager-dashboard">

    {/* HEADER */}
    <div className="dashboard-header">
      <h1>Welcome, {manager.name}</h1>
      <p>
        Department: {manager.department_name}
        <br />
        Manage projects, employees and daily activities.
      </p>
    </div>

    {/* KPI CARDS */}
    <div className="stats-grid">

      <div className="stat-card">
        <h3>Total Employees</h3>
        <div className="value">
          {employees.length}
        </div>
      </div>

      <div className="stat-card">
        <h3>Total Projects</h3>
        <div className="value">
          {projects.length}
        </div>
      </div>

      <div className="stat-card">
        <h3>Active Projects</h3>
        <div className="value">
          {
            projects.filter(
              p =>
                p.status?.toLowerCase() ===
                "active"
            ).length
          }
        </div>
      </div>

      <div className="stat-card">
        <h3>Completed Projects</h3>
        <div className="value">
          {
            projects.filter(
              p =>
                p.status?.toLowerCase() ===
                "completed"
            ).length
          }
        </div>
      </div>

    </div>

    {/* DASHBOARD CARDS */}

    <div className="manager-cards">

      <div
        className={`manager-card ${
          view === "projects"
            ? "active-card"
            : ""
        }`}
        onClick={() =>
          setView("projects")
        }
      >
        <h3>
          📁 Department Projects
        </h3>

        <p>
          {projects.length} Projects
        </p>
      </div>

      <div
        className={`manager-card ${
          view === "employees"
            ? "active-card"
            : ""
        }`}
        onClick={() =>
          setView("employees")
        }
      >
        <h3>
          👥 Department Employees
        </h3>

        <p>
          {employees.length} Employees
        </p>
      </div>

      <div
        className="manager-card"
        onClick={() =>
          navigate(
            "/manager/projects"
          )
        }
      >
        <h3>
          📝 Project Tasks
        </h3>

        <p>
          Assign & Manage Tasks
        </p>
      </div>

      <div
        className="manager-card"
        onClick={() =>
          navigate(
            "/manager/workload"
          )
        }
      >
        <h3>
          📈 Workload Report
        </h3>

        <p>
          Employee Performance
        </p>
      </div>
        <div
        className="manager-card"
        onClick={() =>
          navigate(
            "/manager/daily-status"
          )
        }
      >
        <h3>
          📊 Daily Status
        </h3>

        <p>
          Employee Updates & Progress
        </p>
      </div>
    </div>

    {/* PROJECT TABLE */}

    {view === "projects" && (
      <div className="table-card">

        <h2 className="section-title">
          Department Projects
        </h2>

        <table className="manager-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Project</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>

            {projects.length === 0 ? (
              <tr>
                <td colSpan="3">
                  No Projects Found
                </td>
              </tr>
            ) : (
              projects.map(project => (
                <tr key={project.id}>
                  <td>
                    {project.id}
                  </td>

                  <td>
                    {project.title}
                  </td>

                  <td>
                    <span
                      className={`status ${
                        project.status?.toLowerCase()
                      }`}
                    >
                      {project.status}
                    </span>
                  </td>
                </tr>
              ))
            )}

          </tbody>
        </table>

      </div>
    )}

    {/* EMPLOYEE TABLE */}

    {view === "employees" && (
      <div className="table-card">

        <h2 className="section-title">
          Department Employees
        </h2>

        <table className="manager-table">

          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
            </tr>
          </thead>

          <tbody>

            {employees.length === 0 ? (
              <tr>
                <td colSpan="3">
                  No Employees Found
                </td>
              </tr>
            ) : (
              employees.map(emp => (
                <tr key={emp.id}>
                  <td>{emp.id}</td>

                  <td>
                    {emp.name}
                  </td>

                  <td>
                    {emp.email}
                  </td>
                </tr>
              ))
            )}

          </tbody>

        </table>

      </div>
    )}

    {/* RECENT ACTIVITY */}

    <div className="activity-card">

      <h2 className="section-title">
        Department Overview
      </h2>

      <div className="activity-item">
        <div className="activity-dot" />

        <span>
          Department Name :
          {" "}
          {
            manager.department_name
          }
        </span>
      </div>

      <div className="activity-item">
        <div className="activity-dot" />

        <span>
          Total Employees :
          {" "}
          {employees.length}
        </span>
      </div>

      <div className="activity-item">
        <div className="activity-dot" />

        <span>
          Total Projects :
          {" "}
          {projects.length}
        </span>
      </div>

      <div className="activity-item">
        <div className="activity-dot" />

        <span>
          Manager :
          {" "}
          {manager.name}
        </span>
      </div>

    </div>

  </div>
);
}

export default ManagerDashboard;
