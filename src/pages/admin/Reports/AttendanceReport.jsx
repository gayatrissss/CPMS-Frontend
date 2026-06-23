import { useEffect, useState } from "react";
import { API } from "../../../utils/api"; // <-- use named import
import "./reports.css";

function AttendanceReport() {
  // eslint-disable-next-line no-unused-vars
  const [records, setRecords] = useState([]);
  const [employeeData, setEmployeeData] = useState({});
  // eslint-disable-next-line no-unused-vars
  const [todayAttendance, setTodayAttendance] = useState({});
  const [selectedDate, setSelectedDate] = useState(
  new Date().toISOString().split("T")[0]
);

  // =============================
  // FETCH ATTENDANCE FROM DB
  // =============================
 const loadAttendance = async () => {
  try {
    const res = await API.get("/reports/attendance");
    const allRecords = res.data || [];
    setRecords(allRecords);
    console.log(allRecords);

    if (allRecords.length === 0) return;

    // =============================
    // GROUP BY DEPARTMENT
    // =============================
    const departments = {};
    allRecords.forEach((r) => {
      if (!departments[r.department]) {
        departments[r.department] = [];
      }
      departments[r.department].push(r);
    });

    // =============================
    // EMPLOYEE DATA + TOTALS (TODAY)
    // =============================
    const empData = {};
    const deptTotals = {};
    const today = new Date().toISOString().split("T")[0];

    Object.entries(departments).forEach(([dept, records]) => {
      // Unique employee IDs for total count
      const allEmployeeIds = new Set(records.map((r) => r.employeeId));

      // Employee data for today
      empData[dept] = records.map((r) => ({
  id: r.employee_id,
  name: r.employeeName,
  status: r.status,
  date: r.date,
  checkIn: r.check_in || "-",
}));
      // Department totals
      deptTotals[dept] = allEmployeeIds.size;
    });

    setEmployeeData(empData);

    // =============================
    // WEEKLY CHART
    // =============================
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const chartMap = {};

    days.forEach((d) => {
      chartMap[d] = {};
      Object.keys(departments).forEach((dept) => {
        chartMap[d][dept] = 0;
      });
    });

    allRecords.forEach((r) => {
      if (r.status !== "Present") return;
      const day = days[new Date(`${r.date}T00:00:00`).getDay()];
      chartMap[day][r.department]++;
    });


    // =============================
    // TODAY ATTENDANCE SUMMARY
    // =============================
    const todayData = {};

    Object.entries(departments).forEach(([dept, records]) => {
      const allEmployeeIds = new Set(records.map((r) => r.employeeId));
      const presentToday = new Set(
        records
          .filter((r) => r.date === today && r.status === "Present")
          .map((r) => r.employeeId)
      );

      todayData[dept] = {
        totalEmployees: allEmployeeIds.size,
        presentToday: presentToday.size,
        percentage: allEmployeeIds.size
          ? `${Math.round((presentToday.size / allEmployeeIds.size) * 100)}%`
          : "0%",
      };
    });

    setTodayAttendance(todayData);
  } catch (err) {
    console.error("ATTENDANCE FETCH ERROR:", err);
  }
};

  useEffect(() => {
    loadAttendance();
    
    const interval = setInterval(loadAttendance, 30000);
    return () => clearInterval(interval);
  }, []);


const filteredEmployeeData = {};

console.log("Selected Date:", selectedDate);

Object.keys(employeeData).forEach((dept) => {
  filteredEmployeeData[dept] = employeeData[dept].filter(
    (emp) =>
      emp.date === selectedDate &&
      emp.status === "Present"
  );

  console.log(dept, filteredEmployeeData[dept]);
});
  return (
    <div className="report-container">
      <h1>Attendance Summary</h1>
      <div className="filter-section">
  <label>Select Date:</label>

  <input
    type="date"
    value={selectedDate}
    onChange={(e) =>
      setSelectedDate(e.target.value)
    }
  />
</div>

      {/* EMPLOYEE DETAILS */}
      <div className="table-container">
        <h3>Employee Attendance</h3>
        {Object.keys(filteredEmployeeData).map((dept) => (
          <div key={dept}>
            <h4>{dept} Department</h4>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Check-in</th>
                </tr>
              </thead>
              <tbody>
  {filteredEmployeeData[dept].length === 0 ? (
    <tr>
      <td colSpan="4">
        No Present Employees
      </td>
    </tr>
  ) : (
    filteredEmployeeData[dept].map((emp) => (
     <tr key={`${emp.id}-${emp.date}-${emp.checkIn}`}>
        <td>{emp.name}</td>
        <td>
          {emp.status}
        </td>
        <td>
          {emp.date.split("-").reverse().join("/")}
        </td>
        <td>{emp.checkIn}</td>
      </tr>
    ))
  )}
</tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AttendanceReport;