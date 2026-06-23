import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { API } from "../../../utils/api"; // <-- named import
import "./reports.css";

const COLORS = ["#0284c7", "#22c55e", "#f97316", "#a855f7", "#ef4444"];

function DepartmentPerformance() {
  const [chartData, setChartData] = useState([]);
  const [tableData, setTableData] = useState([]);

  useEffect(() => {
    const fetchDepartmentPerformance = async () => {
      try {
        const res = await API.get("/reports/department-performance"); // <-- use API instance
        const data = res.data;

        if (!data || data.length === 0) return;

        const totalProjects = data.reduce((sum, d) => sum + d.projects, 0);

        /* =========================
           PIE CHART DATA
        ========================= */
        const pieData = data.map((d) => ({
          name: d.department,
          value: Math.round((d.projects / totalProjects) * 100),
        }));

        /* =========================
           TABLE DATA
        ========================= */
        const table = data.map((d, index) => ({
          id: index + 1,
          department: d.department,
          projects: d.projects,
          efficiency:
            d.projects >= 5
              ? "High"
              : d.projects >= 3
              ? "Medium"
              : "Low",
        }));

        setChartData(pieData);
        setTableData(table);
      } catch (error) {
        console.error("DEPARTMENT PERFORMANCE ERROR:", error);
      }
    };

    fetchDepartmentPerformance();
  }, []);

  return (
    <div className="report-container">
      <h1>Department Performance</h1>

      {/* CHART */}
      <div className="chart-container">
        <h3>Work Distribution (%)</h3>
        {chartData.length === 0 ? (
          <p>No data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                outerRadius={120}
                label
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* TABLE */}
      <div className="table-container">
        <h3>Department Summary</h3>
        <table>
          <thead>
            <tr>
              <th>Department</th>
              <th>Projects</th>
              <th>Efficiency</th>
            </tr>
          </thead>
          <tbody>
            {tableData.length === 0 ? (
              <tr>
                <td colSpan="3" className="no-data">
                  No data available
                </td>
              </tr>
            ) : (
              tableData.map((row) => (
                <tr key={row.id}>
                  <td>{row.department}</td>
                  <td>{row.projects}</td>
                  <td
                    className={`status ${
                      row.efficiency === "High"
                        ? "success"
                        : row.efficiency === "Medium"
                        ? "warning"
                        : "failed"
                    }`}
                  >
                    {row.efficiency}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DepartmentPerformance;
