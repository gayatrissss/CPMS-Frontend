import { useEffect, useState } from "react";
import { AUTH_API as API } from "../../../utils/api";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import "../../../styles/EmployeeWorkloadReport.css";

export default function EmployeeWorkloadReport() {
  const [employees, setEmployees] = useState([]);
  const attachmentLink = (filename) => filename ? `${API.defaults.baseURL}/uploads/daily-status/${filename}` : "";
  const [filters, setFilters] = useState({
  employeeId: "all",
  taskId: "all",
  startDate: "",
  endDate: "",
});

  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [report, setReport] = useState({
    summary: {
      totalAssignedTasks: 0,
      activeTasks: 0,
      completedTasks: 0,
      totalHours: 0,
    },
    workload: [],
    dailyStatus: [],
  });

useEffect(() => {
  loadEmployees();
  loadTasks();
}, []);

  const loadEmployees = async () => {
    try {
      const { data } = await API.get("/employees");
      setEmployees(data || []);
    } catch (err) {
      console.error(err);
    }
  };
const loadTasks = async (employeeId) => {
  try {

    if (
      !employeeId ||
      employeeId === "all"
    ) {
      setTasks([]);
      return;
    }

    const { data } = await API.get(
      `/tasks/report-tasks/${employeeId}`
    );

    setTasks(data || []);

  } catch (err) {
    console.error(err);
  }
};
  const generateReport = async () => {
    try {
      setLoading(true);

      const { data } = await API.get(
        "/reports/employee-workload-report",
        {
params: {
  employeeId:
    filters.employeeId === "all"
      ? ""
      : filters.employeeId,

  taskId:
    filters.taskId === "all"
      ? ""
      : filters.taskId,

  startDate: filters.startDate,
  endDate: filters.endDate,
  comment_date: filters.comment_date,
},
        }
      );

      setReport(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load report");
    } finally {
      setLoading(false);
    }
  };
const exportDailyStatusToExcel = () => {
  try {
    const wb = XLSX.utils.book_new();

    // Selected Employee Name
    const employeeName =
      filters.employeeId === "all"
        ? "All Employees"
        : employees.find(
            (e) =>
              String(e.id) ===
              String(filters.employeeId)
          )?.name || "";

    // Selected Task Name
    const taskName =
      filters.taskId === "all"
        ? "All Tasks"
        : tasks.find(
            (t) =>
              String(t.id) ===
              String(filters.taskId)
          )?.title || "";

    // Header Information
    const headerData = [
      ["EMPLOYEE WORKLOAD REPORT"],
      [],
      ["Employee", employeeName],
      ["Task", taskName],
      ["Start Date", filters.startDate || "-"],
      ["End Date", filters.endDate || "-"],
      [],
    ];

    // Table Header
    const tableHeaders = [
  [
    "Date",
    "Employee",
    "Project",
    "Task",
    "Status",
    "Hours",
    "Description",
    "Attachment", // ✅ Add
  ],
];

    // Table Data
    const tableData =
  report.dailyStatus?.map((row) => [
    row.display_date,
    row.employee_name,
    row.project_name,
    row.task_title,
    row.status,
    row.work_hours,
    row.work_description,
    row.attachment ? "View File" : "-",
  ]) || [];

    const wsData = [
      ...headerData,
      ...tableHeaders,
      ...tableData,
    ];

    const ws =
      XLSX.utils.aoa_to_sheet(wsData);
      report.dailyStatus?.forEach((row, index) => {
  if (row.attachment) {
    const attachmentUrl =
      `${API.defaults.baseURL}/uploads/daily-status/${row.attachment}`;

    // Excel row number
    const excelRow = index + 9;

    const cellRef = `H${excelRow}`;

    ws[cellRef] = {
      t: "s",
      v: "View File",
      l: {
        Target: attachmentUrl,
      },
    };
  }
});

    // Column Widths
    ws["!cols"] = [
  { wch: 15 },
  { wch: 25 },
  { wch: 30 },
  { wch: 35 },
  { wch: 15 },
  { wch: 10 },
  { wch: 60 },
  { wch: 35 }, // ✅ Attachment
];

    XLSX.utils.book_append_sheet(
      wb,
      ws,
      "Daily Status"
    );

    const excelBuffer = XLSX.write(
      wb,
      {
        bookType: "xlsx",
        type: "array",
      }
    );

    const file = new Blob(
      [excelBuffer],
      {
        type:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }
    );

    saveAs(
      file,
      `Daily_Status_Report_${new Date()
        .toISOString()
        .split("T")[0]}.xlsx`
    );
  } catch (error) {
    console.error(error);
    alert("Failed to export excel");
  }
};
 const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return isNaN(d) ? "-" : d.toLocaleDateString("en-CA");
};
const getDelayDays = (dueDate, completedAt) => {
    if (!dueDate || !completedAt) return 0;

    const due = new Date(dueDate);
    const completed = new Date(completedAt);

    due.setHours(0, 0, 0, 0);
    completed.setHours(0, 0, 0, 0);

    return Math.floor(
        (completed - due) / (1000 * 60 * 60 * 24)
    );
};

  return (
    <div className="workload-page">

      <div className="page-header">
        <h2>Employee Workload Report</h2>
      </div>

      {/* FILTERS */}

      <div className="filter-card">

        <div className="filter-grid">

          <div>
            <label>Employee</label>

            <select
              value={filters.employeeId}
              onChange={(e) => {
  const employeeId = e.target.value;

  setFilters({
    ...filters,
    employeeId,
    taskId: "all",
  });

  loadTasks(employeeId);
}}
            >
              <option value="all">
                All Employees
              </option>

              {employees.map((emp) => (
                <option
                  key={emp.id}
                  value={emp.id}
                >
                  {emp.name}
                </option>
              ))}
            </select>
          </div>
        <div>
  <label>Task</label>

  <select
    value={filters.taskId}
    onChange={(e) =>
      setFilters({
        ...filters,
        taskId: e.target.value,
      })
    }
  >
    <option value="all">
      All Tasks
    </option>

    {tasks.map((task) => (
      <option
        key={task.id}
        value={task.id}
      >
        {task.title}
      </option>
    ))}
  </select>
</div>
          <div>
            <label>Start Date</label>

            <input
              type="date"
              value={filters.startDate}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  startDate: e.target.value,
                })
              }
            />
          </div>

          <div>
            <label>End Date</label>

            <input
              type="date"
              value={filters.endDate}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  endDate: e.target.value,
                })
              }
            />
          </div>

          <div className="btn-box">
  <button
    className="generate-btn"
    onClick={generateReport}
  >
    {loading
      ? "Loading..."
      : "Generate Report"}
  </button>

  <button
    className="export-btn"
    onClick={exportDailyStatusToExcel}
    disabled={
      report.dailyStatus?.length === 0
    }
  >
    Export Excel
  </button>
</div>

        </div>
      </div>

      {/* SUMMARY */}

      <div className="summary-grid">

        <div className="summary-card">
          <h4>
            Total Assigned Tasks
          </h4>
          <h2>
            {
              report.summary
                ?.totalAssignedTasks
            }
          </h2>
        </div>

        <div className="summary-card active">
          <h4>Active Tasks</h4>
          <h2>
            {
              report.summary
                ?.activeTasks
            }
          </h2>
        </div>

        <div className="summary-card completed">
          <h4>
            Completed Tasks
          </h4>
          <h2>
            {
              report.summary
                ?.completedTasks
            }
          </h2>
        </div>

        <div className="summary-card hours">
          <h4>Total Hours</h4>
          <h2>
            {
              report.summary
                ?.totalHours
            }
          </h2>
        </div>

      </div>

      

      {/* DAILY STATUS */}

      <div className="table-card">

        <h3>
          Daily Status History
        </h3>

        <table>
          <thead>
  <tr>
    <th>Date</th>
    <th>Employee</th>
    <th>Project</th>
    <th>Task</th>
    <th>Hours</th>
    <th>Description</th>
    <th>Attachment</th>
  </tr>
</thead>

          <tbody>

            {report.dailyStatus
              ?.length === 0 ? (
              <tr>
                <td
                  colSpan="8"
                  align="center"
                >
                  No Records
                </td>
              </tr>
            ) : (
              report.dailyStatus.map(
                (row) => (
                  <tr key={row.id}>
                    <td>
                      {
                        row.display_date
                      }
                    </td>

                    <td>
                      {
                        row.employee_name
                      }
                    </td>

                    <td>
                      {
                        row.project_name
                      }
                    </td>

                    <td>
                      {
                        row.task_title
                      }
                    </td>

                    <td>
                      {
                        row.work_hours
                      }
                    </td>

                    <td>
  {row.work_description}
</td>

<td>
  {row.attachment ? (
    <a
      href={attachmentLink(row.attachment)}
      target="_blank"
      rel="noreferrer"
      className="attachment-link"
    >
      📎 View File
    </a>
  ) : (
    "-"
  )}
</td>
                  </tr>
                )
              )
            )}

          </tbody>
        </table>

      </div>
      {/* WORKLOAD */}

      <div className="table-card">

        <h3>
          Current Workload
        </h3>

        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Project</th>
              <th>Employee</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Due Date</th>
            </tr>
          </thead>

          <tbody>

            {report.workload?.length ===
            0 ? (
              <tr>
                <td
                  colSpan="6"
                  align="center"
                >
                  No Records
                </td>
              </tr>
            ) : (
              report.workload.map(
                (task) => (
                  <tr key={task.id}>
                    <td>
                      {task.title}
                    </td>

                    <td>
                      {
                        task.project_name
                      }
                    </td>

                   <td>
  {task.employee_names}
</td>

                    <td>
                      {
                        task.priority
                      }
                    </td>

                    <td>
                      {task.status}
                    </td>

                    <td>
  <div className="due-date-wrapper">
    <div className="due-date">
      {formatDate(task.due_date)}
    </div>

    {task.status === "completed" && task.comment_date && (
      <>
        <div className="completed-date">
          ✓ Completed: {formatDate(task.comment_date)}
        </div>

        <div
          className={`delay-badge ${
            getDelayDays(task.due_date, task.comment_date) <= 0
              ? "on-time"
              : getDelayDays(task.due_date, task.comment_date) <= 2
              ? "slight-delay"
              : "late"
          }`}
        >
          {(() => {
            const delay = getDelayDays(
              task.due_date,
              task.comment_date
            );

            if (delay < 0)
              return `${Math.abs(delay)} Day${
                Math.abs(delay) > 1 ? "s" : ""
              } Early`;

            if (delay === 0) return "On Time";

            return `${delay} Day${delay > 1 ? "s" : ""} Late`;
          })()}
        </div>
      </>
    )}
  </div>
</td>
                  </tr>
                )
              )
            )}

          </tbody>
        </table>
      </div>
    </div>
  );
}