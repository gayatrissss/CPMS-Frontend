import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { API } from "../../../utils/api"; // <-- use your API instance
import "./reports.css";

function UserActivityReport() {
  const [chartData, setChartData] = useState([]);
  const [kpis, setKpis] = useState({
    totalUsers: 0,
    activeToday: 0,
    avgLogins: 0,
  });

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        // Use API instance instead of fetch
        const [logsRes, statsRes] = await Promise.all([
          API.get("/audit-logs"),
          API.get("/user-stats"),
        ]);

        const logs = logsRes.data || [];
        const stats = statsRes.data || [];

        const today = new Date().toISOString().split("T")[0];

        /* =========================
           KPI CALCULATIONS
        ========================= */
        const totalUsers = stats.length;

        const activeToday = logs.filter(
          (l) => l.action === "Login" && l.date.startsWith(today)
        ).length;

        const avgLogins =
          totalUsers === 0
            ? 0
            : Math.round(
                stats.reduce((sum, u) => sum + u.loginCount, 0) / totalUsers
              );

        setKpis({ totalUsers, activeToday, avgLogins });

        /* =========================
           LINE CHART (LAST 5 DAYS)
        ========================= */
        const last5Days = [...Array(5)].map((_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (4 - i));
          return d.toISOString().split("T")[0];
        });

        const chart = last5Days.map((date) => {
          const activeUsers = new Set(
            logs
              .filter((l) => l.action === "Login" && l.date.startsWith(date))
              .map((l) => l.user)
          ).size;

          return { date, users: activeUsers };
        });

        setChartData(chart);
      } catch (error) {
        console.error("USER ACTIVITY REPORT ERROR:", error);
      }
    };

    fetchReportData();
  }, []);

  return (
    <div className="report-container">
      <h1>User Activity Report</h1>

      {/* KPI CARDS */}
      <div className="kpi-container">
        <div className="kpi-card">
          Total Users <br />
          <b>{kpis.totalUsers}</b>
        </div>
        <div className="kpi-card">
           Today's Total Logins<br />
          <b>{kpis.activeToday}</b>
        </div>
        <div className="kpi-card">
          Avg Logins <br />
          <b>{kpis.avgLogins}</b>
        </div>
      </div>

      {/* CHART */}
      <div className="chart-container">
        <h3>Daily Active Users (Last 5 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="users"
              stroke="#0284c7"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default UserActivityReport;
