import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";
import { FaCheckCircle, FaClock, FaPauseCircle, FaExclamationCircle } from "react-icons/fa";
import { API } from "../../../utils/api";
import "./reports.css";

function ProjectProgressReport() {
  const [projectData, setProjectData] = useState([]);
  const [projectTableData, setProjectTableData] = useState([]);
  const [kpis, setKpis] = useState({
    total: 0,
    active: 0,
    completed: 0,
    on_hold: 0,
  });

 useEffect(() => {
  const fetchProjects = async () => {
    try {
      const projRes = await API.get("/reports/project-progress");
      const projects = projRes.data || [];

      // 🔥 Fetch tasks project-wise
      const projectTasks = await Promise.all(
        projects.map(async (p) => {
          try {
            const res = await API.get(`/projects/${p.id}/tasks`);
            return {
              projectId: p.id,
              tasks: res.data || [],
            };
          } catch (err) {
            console.error(`Task fetch failed for project ${p.id}`, err);
            return { projectId: p.id, tasks: [] };
          }
        })
      );

      // 🔥 Calculate progress
      const tableData = projects.map((p, index) => {
        const taskGroup = projectTasks.find(
          (t) => t.projectId === p.id
        );

        const tasks = taskGroup?.tasks || [];

        const total = tasks.length;

        const progress =
  total === 0
    ? 0
    : Math.round(
        tasks.reduce((sum, t) => {
          const status = t.status?.toLowerCase();

          if (status === "completed") return sum + 1;
          if (status === "in-progress") return sum + 0.5;
          if (status === "todo") return sum + 0;

          return sum;
        }, 0) / total * 100
      );
        return {
          id: p.id || index + 1,
          project: p.name,
          department: p.department,
          progress,
          status: (p.status || "unknown").toLowerCase(),
        };
      });

      setProjectTableData(tableData);
      setProjectData(tableData);

      // KPI
      const total = tableData.length;
      const active = tableData.filter(
        (p) => p.status === "active"
      ).length;
      const completed = tableData.filter(
        (p) => p.status === "completed"
      ).length;
      const on_hold = tableData.filter(
        (p) => p.status === "on_hold"
      ).length;

      setKpis({ total, active, completed, on_hold });

    } catch (err) {
      console.error("Failed to load project progress", err);
    }
  };

  fetchProjects();
}, []);
  return (
    <div className="report-container">
      <h1>Project Progress Report</h1>

      {/* KPI Cards */}
      <div className="kpi-container">
        <div className="kpi-card">
          Total Projects
          <br />
          <b>{kpis.total}</b>
        </div>
        <div className="kpi-card">
          Active Projects
          <br />
          <b>{kpis.active}</b>
        </div>
        <div className="kpi-card">
          Completed Projects
          <br />
          <b>{kpis.completed}</b>
        </div>
        <div className="kpi-card">
          On Hold
          <br />
          <b>{kpis.on_hold}</b>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="chart-container">
        <h3>Project Completion (%)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={projectData}>
            <defs>
  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stopColor="#22c55e" />
    <stop offset="50%" stopColor="#3b82f6" />
    <stop offset="100%" stopColor="#ef4444" />
  </linearGradient>
</defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="project" />
            <YAxis />
            <Tooltip
  formatter={(value, name, props) => [
    `${value}%`,
    `Progress (${props.payload.status})`,
  ]}
/>
          <Bar dataKey="progress" fill="url(#colorGradient)" radius={[10, 10, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Project Table */}
      <div className="table-container">
        <h3>Project Details</h3>
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Department</th>
              <th>Progress</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {projectTableData.map((row) => (
              <tr key={row.id}>
                <td>{row.project}</td>
                <td>{row.department}</td>
                <td>{row.progress}%</td>
                <td>
                  <StatusBadge status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function StatusBadge({ status }) {
  const s = status?.toLowerCase();

  let icon, className, label;

  switch (s) {
    case "completed":
      icon = <FaCheckCircle />;
      className = "status-badge completed";
      label = "Completed";
      break;

    case "active":
    case "in-progress":
      icon = <FaClock />;
      className = "status-badge active";
      label = "Active";
      break;

    case "on_hold":
      icon = <FaPauseCircle />;
      className = "status-badge on_hold";
      label = "On Hold";
      break;

    default:
      icon = <FaExclamationCircle />;
      className = "status-badge unknown";
      label = "Unknown";
  }

  return (
    <span className={className}>
      {icon}
      <span style={{ marginLeft: "6px" }}>{label}</span>
    </span>
  );
}
export default ProjectProgressReport;