import { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../../styles/managerDailyStatus.css";
import { AUTH_API } from "../../utils/api";

import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function ManagerDailyStatus() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hoveredStatuses, setHoveredStatuses] = useState({});

  const location = useLocation();
  const taskId = location.state?.taskId;
  const navigate = useNavigate();
  const passedEmployeeId = location.state?.employeeId; // from ProjectDetails view
  const passedEmployeeName = location.state?.employeeName || "Employee";
  const attachmentLink = (filename) => filename ? `${AUTH_API.defaults.baseURL}/uploads/daily-status/${filename}` : "";
  /* =========================
     FETCH EMPLOYEES (MANAGER VIEW)
  ========================= */
  const fetchEmployees = useCallback(async () => {
    try {
      if (passedEmployeeId) {
        setEmployees([]); // admin viewing a single employee → no list needed
        return;
      }
      const res = await AUTH_API.get("/manager/dashboard");
      setEmployees(Array.isArray(res.data.employees) ? res.data.employees : []);
    } catch (err) {
      console.error(err.response?.data || err);
      setEmployees([]);
    }
  }, [passedEmployeeId]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  /* =========================
     FETCH DAILY STATUS
  ========================= */
  const loadDailyStatus = useCallback(async (employee) => {
    try {
      setSelectedEmployee(employee);
      setLoading(true);

      const res = await AUTH_API.get(`/daily-status/user/${employee.id}`);

let data = Array.isArray(res.data) ? res.data : [];

// ✅ only selected task status
if (taskId) {
  data = data.filter(
    (s) => Number(s.task_id) === Number(taskId)
  );
}

setStatuses(data);
    } catch (err) {
      console.error(err.response?.data || err);
      setStatuses([]);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  /* =========================
     LOAD PASSED EMPLOYEE STATUS (ADMIN FLOW)
  ========================= */
  useEffect(() => {
    const loadAdminStatus = async () => {
      if (!passedEmployeeId) return;

      try {
        setLoading(true);

        const res = await AUTH_API.get(`/daily-status/user/${passedEmployeeId}`);
        let data = Array.isArray(res.data) ? res.data : [];

        // ✅ only selected task status
        if (taskId) {
          data = data.filter(
            (s) => Number(s.task_id) === Number(taskId)
          );
        }

        setStatuses(data);

        setSelectedEmployee({
          id: passedEmployeeId,
          name: passedEmployeeName,
        });
      } catch (err) {
        console.error(err.response?.data || err);
        setStatuses([]);
      } finally {
        setLoading(false);
      }
    };

    loadAdminStatus();
  }, [passedEmployeeId, passedEmployeeName,taskId]);

  /* =========================
     FETCH TOOLTIP DATA
  ========================= */
  const fetchRecentStatuses = useCallback(
    async (employeeId) => {
      if (hoveredStatuses[employeeId]) return;

      try {
        const res = await AUTH_API.get(`/daily-status/user/${employeeId}`);
        let data = Array.isArray(res.data) ? res.data : [];

        data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        const recent = data.slice(0, 3);

        setHoveredStatuses((prev) => ({
          ...prev,
          [employeeId]: recent,
        }));
      } catch (err) {
        console.error(err.response?.data || err);
        setHoveredStatuses((prev) => ({ ...prev, [employeeId]: [] }));
      }
    },
    [hoveredStatuses]
  );

  useEffect(() => {
    if (employees.length > 0) {
      employees.forEach((e) => fetchRecentStatuses(e.id));
    }
  }, [employees, fetchRecentStatuses]);

  /* =========================
     CHART DATA
  ========================= */
const chartStatuses = taskId
  ? statuses.filter(
      (s) => Number(s.task_id) === Number(taskId)
    )
  : statuses;
   
/* =========================
   TASK PERFORMANCE CHART
========================= */

const uniqueTasks = Object.values(
  chartStatuses.reduce((acc, item) => {
    if (!acc[item.task_id]) {
      acc[item.task_id] = item;
    }
    return acc;
  }, {})
);
const task = uniqueTasks[0];

let delayDays = 0;
let delayStatus = "Pending";

if (task?.completion_date) {
  delayDays = Math.ceil(
    (new Date(task.completion_date) -
      new Date(task.due_date)) /
      (1000 * 60 * 60 * 24)
  );

  if (delayDays > 0) {
    delayStatus = `Delayed by ${delayDays} Day(s)`;
  } else if (delayDays < 0) {
    delayStatus = `Completed ${Math.abs(
      delayDays
    )} Day(s) Early`;
  } else {
    delayStatus = "Completed On Time";
  }
}
const taskComparisonChart = {
  labels: ["Due Date", "Completion Date"],

  datasets: [
    {
      label: task?.task_title || "Task",

      data: task
        ? [
            new Date(task.due_date).getTime(),
            task.completion_date
              ? new Date(task.completion_date).getTime()
              : null,
          ]
        : [],

      backgroundColor: [
        "#3b82f6",

        delayDays > 0
          ? "#ef4444"
          : "#22c55e",
      ],
    },
  ],
};
const taskComparisonOptions = {
  responsive: true,

  plugins: {
    legend: {
      display: false,
    },

    tooltip: {
      callbacks: {
        label: (context) =>
          new Date(
            context.raw
          ).toLocaleDateString("en-GB"),
      },
    },
  },

  scales: {
    y: {
      ticks: {
        callback: (value) =>
          new Date(value).toLocaleDateString(
            "en-GB"
          ),
      },
    },
  },
};

  if (loading) return <p>Loading daily status...</p>;

  return (
    <div className="manager-daily-page">
      <h2>Employee Daily Status</h2>

      {/* =========================
         EMPLOYEE TABLE
      ========================= */}
      {!selectedEmployee && (
        <table className="manager-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan="2">No employees found</td>
              </tr>
            ) : (
              employees.map((e) => (
                <tr key={e.id}>
                  <td
                    className="employee-name"
                    onMouseEnter={() => fetchRecentStatuses(e.id)}
                  >
                    {e.name}
                    <div className="tooltip">
                      {hoveredStatuses[e.id]
                        ? hoveredStatuses[e.id].length > 0
                          ? hoveredStatuses[e.id].map((s, i) => (
                              <div key={i}>• {s.work_description}</div>
                            ))
                          : "No recent tasks"
                        : "Loading..."}
                    </div>
                  </td>

                  <td>
                    <button
                      className="btn btn-view"
                      onClick={() => loadDailyStatus(e)}
                    >
                      👁 View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* =========================
         DAILY STATUS VIEW
      ========================= */}
      {selectedEmployee && (
        <>
          <button className="btn btn-back" onClick={() => navigate(-1)}>
            ⬅ Back
          </button>

          <h3>{selectedEmployee.name}'s Daily Status</h3>

          <div className="charts-grid">
           
<div className="chart-card">
  <h4>Task Performance</h4>

  <div
    style={{
      textAlign: "center",
      padding: "20px",
      fontSize: "18px",
      fontWeight: "bold",
      color:
        delayDays > 0
          ? "red"
          : delayDays < 0
          ? "green"
          : "#2563eb",
    }}
  >
    {delayStatus}
  </div>

  <p>
    <strong>Due Date:</strong>{" "}
    {task?.due_date
      ? new Date(task.due_date).toLocaleDateString(
          "en-GB"
        )
      : "-"}
  </p>

  <p>
    <strong>Completion Date:</strong>{" "}
    {task?.completion_date
      ? new Date(
          task.completion_date
        ).toLocaleDateString("en-GB")
      : "-"}
  </p>
</div>
            <div className="chart-card">
  <h4>Due Date vs Completion Date</h4>

  <Bar
  data={taskComparisonChart}
  options={taskComparisonOptions}
/>
</div>
          </div>

          <div className="table-card">
            <table>
              <thead>
  <tr>
    <th>Date</th>
    <th>Task</th>
    <th>Description</th>
    <th>Attachment</th>
    <th>Hours</th>
  </tr>
</thead>
              <tbody>
                {statuses.length === 0 ? (
                  <tr>
                    <td colSpan="6">No daily status found</td>
                  </tr>
                ) : (
                  statuses.map((s) => (
                   <tr key={s.id}>
  <td>
    {s.display_date}
  </td>

  <td>{s.task_title}</td>

  <td>{s.work_description}</td>

  <td>
  {s.attachment ? (
    <a
      href={attachmentLink(s.attachment)}
      target="_blank"
      rel="noopener noreferrer"
      className="attachment-link"
    >
      📎 View
    </a>
  ) : (
    "-"
  )}
</td>

  <td>{s.work_hours || "-"}</td>
</tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default ManagerDailyStatus;