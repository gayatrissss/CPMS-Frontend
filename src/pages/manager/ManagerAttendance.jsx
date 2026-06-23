import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

function ManagerAttendance() {
  const [present, setPresent] = useState(0);
  const [absent, setAbsent] = useState(0);
  const [tableData, setTableData] = useState([]);

  useEffect(() => {
    const manager = JSON.parse(localStorage.getItem("loggedInUser"));
    const attendance = JSON.parse(localStorage.getItem("attendance")) || [];
    const employees = JSON.parse(localStorage.getItem("adminEmployees")) || [];

    if (!manager) return;

    /* ✅ MANAGER TEAM ONLY */
    const team = employees.filter(
      e =>
        String(e.department || "").toLowerCase() ===
        String(manager.department || "").toLowerCase()
    );

    const today = new Date().toISOString().split("T")[0];
    const todayRecords = attendance.filter(a => a.date === today);

    /* ✅ BUILD TABLE ROWS */
    const rows = team.map(emp => {
      const record = todayRecords.find(
        a => String(a.employeeId) === String(emp.id)
      );

      return {
        id: emp.id,
        name: emp.name,
        status: record ? record.status : "Absent",
        checkIn: record?.checkIn || "--"
      };
    });

    const presentCount = rows.filter(r => r.status === "Present").length;

    setTableData(rows);
    setPresent(presentCount);
    setAbsent(rows.length - presentCount);
  }, []);

  const data = [
    { name: "Present", value: present },
    { name: "Absent", value: absent }
  ];

  return (
    <div className="manager-page">
      <h2>Team Attendance (Today)</h2>

      {/* ================= CHART ================= */}
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} dataKey="value" label>
            <Cell fill="#4caf50" />
            <Cell fill="#f44336" />
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>

      {/* ================= TABLE ================= */}
      <table className="manager-table" style={{ marginTop: "20px" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Employee Name</th>
            <th>Status</th>
            <th>Check-In</th>
          </tr>
        </thead>

        <tbody>
          {tableData.length === 0 ? (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                No attendance data
              </td>
            </tr>
          ) : (
            tableData.map(emp => (
              <tr key={emp.id}>
                <td>{emp.id}</td>
                <td>{emp.name}</td>
                <td
                  className={`status ${
                    emp.status === "Present" ? "active" : "failed"
                  }`}
                >
                  {emp.status}
                </td>
                <td>{emp.checkIn}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ManagerAttendance;