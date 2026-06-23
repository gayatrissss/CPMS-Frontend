import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Cell } from "recharts";
import { AUTH_API } from "../../utils/api"; // <-- use centralized API wrapper

function TeamTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // =========================
  // FETCH TASKS FROM BACKEND
  // =========================
  const fetchTasks = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("loggedInUser"));

      if (!user?.department_id) {
        console.error("User not authenticated or missing department_id");
        setLoading(false);
        return;
      }

      const res = await AUTH_API.get(`/tasks/department/${user.department_id}`);

      // normalize progress
      const tasksData = (res.data || []).map((t) => {
        let progress = 0;
        if (t.progress !== null && t.progress !== undefined && !isNaN(t.progress)) {
          progress = Number(t.progress);
        }
        return { ...t, progress };
      });

      setTasks(tasksData);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // =========================
  // TASK STATUS CHART DATA
  // =========================
  const taskStatusData = [
    { name: "Completed", count: tasks.filter((t) => t.status === "completed").length },
    { name: "In Progress", count: tasks.filter((t) => t.status === "in-progress").length },
    { name: "To Do", count: tasks.filter((t) => t.status === "todo").length },
  ];

  if (loading) return <p>Loading tasks...</p>;

  // =========================
  // STATUS COLOR FUNCTION
  // =========================
  const getStatusStyle = (status) => {
    switch (status) {
      case "completed":
        return { color: "green", fontWeight: "bold" };
      case "in-progress":
        return { color: "orange", fontWeight: "bold" };
      case "todo":
      default:
        return { color: "blue", fontWeight: "bold" };
    }
  };
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;

    // gradient color logic
    let gradient = "linear-gradient(135deg, #2196f3, #bbdefb)";

    if (label === "Completed") {
      gradient = "linear-gradient(135deg, #00c853, #b9f6ca)";
    } else if (label === "In Progress") {
      gradient = "linear-gradient(135deg, #ff9800, #ffe0b2)";
    }

    return (
      <div
        style={{
          padding: "10px 14px",
          borderRadius: "10px",
          color: "#fff",
          background: gradient,
          boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
          fontSize: "13px",
          backdropFilter: "blur(6px)",
          border: "1px solid rgba(255,255,255,0.2)",
        }}
      >
        <strong>{label}</strong>
        <div>{value} tasks</div>
      </div>
    );
  }

  return null;
};
  return (
    <div className="manager-page" style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h2>Team Tasks</h2>

      {/* =========================
          TASK STATUS BAR CHART
      ========================= */}
      <div
        className="chart-container"
        style={{
          background: "#fff",
          padding: "20px",
          borderRadius: "8px",
          marginBottom: "20px",
        }}
      >
        {taskStatusData.every((d) => d.count === 0) ? (
          <p style={{ textAlign: "center" }}>No task data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
  <BarChart data={taskStatusData}>

    {/* ✅ GRADIENT DEFINITIONS */}
    <defs>
      <linearGradient id="completedGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#00c853" />
        <stop offset="100%" stopColor="#b9f6ca" />
      </linearGradient>

      <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ff9800" />
        <stop offset="100%" stopColor="#ffe0b2" />
      </linearGradient>

      <linearGradient id="todoGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2196f3" />
        <stop offset="100%" stopColor="#bbdefb" />
      </linearGradient>
    </defs>

    <XAxis dataKey="name" />
    <YAxis allowDecimals={false} />
    <Tooltip content={<CustomTooltip />} />

    <Bar dataKey="count" radius={[10, 10, 0, 0]}>
      {taskStatusData.map((entry, index) => {
        let fillColor = "";

        if (entry.name === "Completed") fillColor = "url(#completedGradient)";
        else if (entry.name === "In Progress") fillColor = "url(#progressGradient)";
        else fillColor = "url(#todoGradient)";

        return <Cell key={index} fill={fillColor} />;
      })}
    </Bar>

  </BarChart>
</ResponsiveContainer>
        )}
      </div>

      {/* =========================
          TASK LIST TABLE
      ========================= */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f2f2f2" }}>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Task</th>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Employee</th>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {tasks.length === 0 ? (
            <tr>
              <td colSpan="3" style={{ textAlign: "center", padding: "10px" }}>
                No tasks assigned
              </td>
            </tr>
          ) : (
            tasks.map((t) => (
              <tr key={t.id}>
                <td style={{ padding: "10px", border: "1px solid #ddd" }}>{t.title}</td>
                <td style={{ padding: "10px", border: "1px solid #ddd" }}>{t.assigned_to_name}</td>
                <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                  <span style={getStatusStyle(t.status)}>{t.status}</span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TeamTasks;
