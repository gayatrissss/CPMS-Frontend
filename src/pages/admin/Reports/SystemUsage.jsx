import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useState, useEffect, useCallback } from "react";
import "./reports.css";

function SystemUsage({ attendance }) {
  const [usageData, setUsageData] = useState([]);
  const [moduleData, setModuleData] = useState([]);

  // Generate chart and module usage dynamically
  const generateSystemData = useCallback(() => {
    if (!attendance || attendance.length === 0) {
      setUsageData([]);
      setModuleData([]);
      return;
    }

    // 1️⃣ Generate chart: logins per hour
    const chartMap = {}; // key: hour label, value: count

    attendance.forEach((record) => {
      if (!record.checkIn || record.status?.toLowerCase() !== "present") return;

      // Parse check-in time
      const [timeStr, ampm] = record.checkIn.split(" "); // "11:45:06 am"
      const [hours] = timeStr.split(":").map(Number);

      let hourNum = hours;
      if (ampm.toLowerCase() === "pm" && hourNum !== 12) hourNum += 12;
      if (ampm.toLowerCase() === "am" && hourNum === 12) hourNum = 0;

      const hourLabel = ((hourNum + 11) % 12 + 1) + " " + ampm.toUpperCase();
      chartMap[hourLabel] = (chartMap[hourLabel] || 0) + 1;
    });

    // 2️⃣ Fill all hours of the day
    const orderedHours = [
      "12 AM","1 AM","2 AM","3 AM","4 AM","5 AM","6 AM","7 AM","8 AM","9 AM",
      "10 AM","11 AM","12 PM","1 PM","2 PM","3 PM","4 PM","5 PM","6 PM","7 PM",
      "8 PM","9 PM","10 PM","11 PM"
    ];

    const chartArr = orderedHours.map((hour) => ({
      time: hour,
      users: chartMap[hour] || 0,
    }));

    setUsageData(chartArr);

    // 3️⃣ Generate module usage table
    const moduleMap = {};
    attendance.forEach((record) => {
      if (record.status?.toLowerCase() !== "present") return;
      const module = record.department || "Unknown";
      moduleMap[module] = (moduleMap[module] || 0) + 1;
    });

    const moduleArr = Object.entries(moduleMap).map(([module, count], idx) => {
      let usage = "Low";
      if (count > 5) usage = "High";
      else if (count > 2) usage = "Medium";
      return { id: idx + 1, module, usage, count };
    });

    // Sort modules High → Medium → Low
    moduleArr.sort((a, b) => {
      const priority = { High: 3, Medium: 2, Low: 1 };
      return priority[b.usage] - priority[a.usage];
    });

    setModuleData(moduleArr);
  }, [attendance]);

  useEffect(() => {
    generateSystemData();
  }, [generateSystemData]);

  return (
    <div className="report-container">
      <h1>System Usage</h1>

      {/* CHART */}
      <div className="chart-container">
        <h3>Employee Check-ins by Hour</h3>
        {usageData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={usageData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="users" stroke="#0284c7" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p style={{ textAlign: "center" }}>No check-in data available</p>
        )}
      </div>

      {/* MODULE USAGE TABLE */}
      <div className="table-container">
        <h3>Module Usage</h3>
        {moduleData.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Module</th>
                <th>Usage Level</th>
                <th>Logins</th>
              </tr>
            </thead>
            <tbody>
              {moduleData.map((row) => (
                <tr key={row.id}>
                  <td>{row.module}</td>
                  <td className={`status ${row.usage.toLowerCase()}`}>{row.usage}</td>
                  <td>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ textAlign: "center" }}>No module usage data available</p>
        )}
      </div>
    </div>
  );
}

export default SystemUsage;
