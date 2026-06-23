import React, { useEffect, useState, useCallback } from "react";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { AUTH_API } from "../../utils/api"; 
import "../../styles/managerReports.css";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const ManagerReports = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  const departmentId = user?.department_id;

  // ✅ Wrap fetchReports in useCallback to avoid stale reference
  const fetchReports = useCallback(async () => {
    try {
      if (!departmentId) {
        console.error("No department id found for manager");
        return;
      }

      const [tasksRes, projectsRes, employeesRes, attendanceRes] = await Promise.all([
        AUTH_API.get(`/managerReports/tasks/${departmentId}`),
        AUTH_API.get(`/managerReports/projects/${departmentId}`),
        AUTH_API.get(`/managerReports/employees/${departmentId}`),
        AUTH_API.get(`/managerReports/attendance/${departmentId}`),
      ]);

      const employeesData = (employeesRes.data || []).filter(
        (e) => Number(e.department_id) === Number(departmentId)
      );

      const employeeIds = employeesData.map((e) => e.id);

      const tasksData = (tasksRes.data || []).filter((task) =>
        employeeIds.includes(task.assigned_to)
      );

      const attendanceData = (attendanceRes.data || []).filter((a) =>
        employeeIds.includes(a.employee_id)
      );

      const projectsData = (projectsRes.data || []).map((project) => {
        const projectTasks = tasksData.filter((task) => task.project_id === project.id);
        const avgProgress =
          projectTasks.length > 0
            ? Math.round(projectTasks.reduce((sum, t) => sum + (t.progress || 0), 0) / projectTasks.length)
            : 0;
        return { ...project, progress: avgProgress };
      });

      setEmployees(employeesData);
      setTasks(tasksData);
      setAttendance(attendanceData);
      setProjects(projectsData);
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    }
  }, [departmentId]);

  // ✅ Add fetchReports to dependencies
  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Prepare chart data
  const taskStatusCounts = tasks.reduce(
    (acc, task) => {
      const status = task.status || "todo";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    { todo: 0, "in-progress": 0, completed: 0, on_hold: 0 }
  );

  const taskStatusData = {
    labels: ["To Do", "In Progress", "Completed", "On Hold"],
    datasets: [
      {
        data: [
          taskStatusCounts.todo,
          taskStatusCounts["in-progress"],
          taskStatusCounts.completed,
          taskStatusCounts.on_hold,
        ],
        backgroundColor: ["#FF6384", "#36A2EB", "#4BC0C0", "#FFCE56"],
      },
    ],
  };

  const projectProgressData = {
    labels: projects.map((p) => p.name || p.title),
    datasets: [
      {
        label: "Project Progress (%)",
        data: projects.map((p) => p.progress || 0),
        backgroundColor: "rgba(75,192,192,0.6)",
      },
    ],
  };
const getEmployeeName = (id) => {
  if (!id) return "-";

  const emp = employees.find(
    (e) => Number(e.id) === Number(id)
  );

  return emp ? emp.name : `ID: ${id}`;
};
const createGradient = (ctx, color1, color2) => {
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);
  return gradient;
};
  return (
    <div className="manager-reports-container">
      <h2>Manager Reports</h2>

      <div className="charts-container">
        <div className="chart">
          <h3>Task Status</h3>
         <Doughnut
  data={{
    ...taskStatusData,
    datasets: [
      {
        ...taskStatusData.datasets[0],
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          return [
            createGradient(ctx, "#ff6a88", "#ff99ac"),
            createGradient(ctx, "#36d1dc", "#5b86e5"),
            createGradient(ctx, "#43e97b", "#38f9d7"),
            createGradient(ctx, "#f7971e", "#ffd200"),
          ];
        },
        borderWidth: 0,
      },
    ],
  }}
  options={{
    plugins: {
      legend: {
        labels: {
          color: "#555",
          font: { size: 13, weight: "600" }
        }
      }
    }
  }}
/>
        </div>

        <div className="chart">
          <h3>Project Progress</h3>
         <Bar
  data={{
    ...projectProgressData,
    datasets: [
      {
        ...projectProgressData.datasets[0],
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          return createGradient(ctx, "#667eea", "#764ba2");
        },
        borderRadius: 8,
      },
    ],
  }}
  options={{
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#222",
        titleColor: "#fff",
        bodyColor: "#ddd",
        borderColor: "#555",
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: { color: "#555" },
      },
      y: {
        ticks: { color: "#555" },
      },
    },
  }}
/>
        </div>
      </div>

      <div className="tables-container">
        <div className="table-section">
          <h3>Employees</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>{e.name}</td>
                  <td>{e.email}</td>
                  <td>{e.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-section">
          <h3>Tasks</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Assigned To</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.id}</td>
                  <td>{t.title}</td>
                  <td>{t.status}</td>
                  <td>{t.progress}%</td>
                  <td>{getEmployeeName(t.assigned_to)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-section">
          <h3>Attendance Today</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Employee ID</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((a) => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{getEmployeeName(a.employee_id)}</td>
                  <td>{a.status}</td>
                  <td>{new Date(a.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagerReports;
