import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Cell } from "recharts";
import { AUTH_API } from "../../utils/api";
import "../../styles/managerDashboard.css";

function EmployeeWorkload() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
const [completeTaskData, setCompleteTaskData] = useState(null);
const [completeComment, setCompleteComment] = useState("");
  const pageSize = 10;

  /* =========================
     LOAD EMPLOYEES
  ========================= */
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setLoadingEmployees(true);
        const res = await AUTH_API.get("/manager/dashboard");
        setEmployees(res.data.employees || []);
      } catch (err) {
        console.error("LOAD EMPLOYEES ERROR:", err);
        setEmployees([]);
      } finally {
        setLoadingEmployees(false);
      }
    };
    loadEmployees();
  }, []);

  /* =========================
     LOAD TASKS FOR SELECTED EMPLOYEE
  ========================= */
  const loadTasks = async (employeeId) => {
    try {
      setSelectedEmployee(null);
      setTasks([]);
      setChartData([]);
      setLoadingTasks(true);

      const res = await AUTH_API.get(`/tasks/employee/all?employeeId=${employeeId}`);
      setTasks(res.data || []);

      const employee = employees.find((e) => e.id === employeeId);
      setSelectedEmployee(employee);

      const workloadMap = {
        name: employee?.name || "Unknown",
        todo: 0,
        "in-progress": 0,
        completed: 0,
      };

      res.data.forEach((task) => {
        if (task.status === "todo") workloadMap.todo++;
        else if (task.status === "in-progress") workloadMap["in-progress"]++;
        else if (task.status === "completed") workloadMap.completed++;
      });

      setChartData([workloadMap]);
    } catch (err) {
      console.error("LOAD TASKS ERROR:", err);
    } finally {
      setLoadingTasks(false);
    }
  };


  /* =========================
     SEARCH + PAGINATION LOGIC
  ========================= */
  const filteredEmployees = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      (e.email && e.email.toLowerCase().includes(search.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredEmployees.length / pageSize);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          padding: "10px 14px",
          borderRadius: "12px",
          background: "linear-gradient(135deg, #1e1e2f, #2c2c54)",
          color: "#fff",
          boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
          fontSize: "13px",
          backdropFilter: "blur(6px)",
          border: "1px solid rgba(255,255,255,0.1)"
        }}
      >
        {payload.map((p, i) => (
          <div key={i}>
            <strong>{p.name}</strong>: {p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};
const renderLegend = () => {
  const items = [
    { name: "To Do", color: "#2196f3" },
    { name: "In Progress", color: "#ff9800" },
    { name: "Completed", color: "#4caf50" },
  ];



  return (
    <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginTop: "10px" }}>
      {items.map((item, index) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          
          {/* 🔥 COLORED BOX */}
          <div
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "3px",
              background: item.color,
            }}
          />

          <span style={{ fontSize: "13px", fontWeight: "500" }}>
            {item.name}
          </span>
        </div>
      ))}
    </div>
  );
};
const markComplete = (task) => {
  if (task.status === "completed") return;

  setCompleteTaskData(task);
  setCompleteComment("");
  setShowCompleteModal(true);
};
const submitCompleteTask = async () => {
  if (!completeComment.trim()) {
    alert("Completion reason is required");
    return;
  }

  try {
    await AUTH_API.put(
      `/tasks/status/${completeTaskData.id}`,
      {
        status: "completed",
        comment: completeComment.trim(),
      }
    );

    alert("Task completed successfully");

    setShowCompleteModal(false);
    setCompleteComment("");
    setCompleteTaskData(null);

    if (selectedEmployee) {
      await loadTasks(selectedEmployee.id);
    }
  } catch (err) {
    console.error("COMPLETE TASK ERROR:", err);
    alert("Failed to complete task");
  }
};
  return (
    <div className="manager-page">
      <h2>Employee Workload</h2>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search employees..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setCurrentPage(1);
        }}
        style={{ marginBottom: "10px", padding: "6px", width: "300px" }}
      />

      {/* EMPLOYEES TABLE */}
      <h3>Department Employees</h3>
      {loadingEmployees ? (
        <p>Loading employees...</p>
      ) : (
        <table className="manager-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedEmployees.length === 0 ? (
              <tr>
                <td colSpan="4">No employees found</td>
              </tr>
            ) : (
              paginatedEmployees.map((e) => (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>{e.name}</td>
                  <td>{e.email}</td>
                  <td>
                    <button
                      onClick={() => loadTasks(e.id)}
                      disabled={loadingTasks}
                      style={{
                        background: "#2196f3",
                        color: "white",
                        border: "none",
                        padding: "4px 10px",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      {loadingTasks && selectedEmployee?.id === e.id
                        ? "Loading..."
                        : "View Workload"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div style={{ marginTop: "10px" }}>
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            style={{ marginRight: "5px" }}
          >
            Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            style={{ marginLeft: "5px" }}
          >
            Next
          </button>
        </div>
      )}

      {/* SELECTED EMPLOYEE TASKS + CHART */}
      {selectedEmployee && tasks.length > 0 && (
        <div className="employee-tasks-section" style={{ marginTop: "30px" }}>
          <h3>Workload of {selectedEmployee.name}</h3>

         <ResponsiveContainer width="100%" height={300}>
  <BarChart data={chartData}>

    {/* ✅ GRADIENTS */}
    <defs>
      <linearGradient id="todoGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#42a5f5" />
        <stop offset="100%" stopColor="#bbdefb" />
      </linearGradient>

      <linearGradient id="progressGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ff9800" />
        <stop offset="100%" stopColor="#ffe0b2" />
      </linearGradient>

      <linearGradient id="completeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#00c853" />
        <stop offset="100%" stopColor="#b9f6ca" />
      </linearGradient>
    </defs>

    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
    <XAxis dataKey="name" />
    <YAxis allowDecimals={false} />
    <Tooltip content={<CustomTooltip />} />
    {/* TODO */}
    <Bar dataKey="todo" radius={[10, 10, 0, 0]}>
      {chartData.map((_, i) => (
        <Cell key={i} fill="url(#todoGrad)" />
      ))}
    </Bar>

    {/* IN PROGRESS */}
    <Bar dataKey="in-progress" radius={[10, 10, 0, 0]}>
      {chartData.map((_, i) => (
        <Cell key={i} fill="url(#progressGrad)" />
      ))}
    </Bar>

    {/* COMPLETED */}
    <Bar dataKey="completed" radius={[10, 10, 0, 0]}>
      {chartData.map((_, i) => (
        <Cell key={i} fill="url(#completeGrad)" />
      ))}
    </Bar>

  </BarChart>
</ResponsiveContainer>
{renderLegend()}

          <table className="manager-table" style={{ marginTop: "20px" }}>
            <thead>
              <tr>
                <th>Project</th>
                <th>Task</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>{task.project_name || "N/A"}</td>
                  <td>{task.title}</td>
                  <td
                    style={{
                      color:
                        task.status === "completed"
                          ? "green"
                          : task.status === "in-progress"
                          ? "orange"
                          : "blue",
                    }}
                  >
                    {task.status}
                  </td>
                  <td>{task.due_date ? new Date(task.due_date).toLocaleDateString() : "N/A"}</td>
                  <td>
                    {task.status !== "completed" && (
        <button
  onClick={() => markComplete(task)}
  style={{
    background: "#4caf50",
    color: "white",
    border: "none",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "12px",
    cursor: "pointer",
  }}
>
  Complete
</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showCompleteModal && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.45)",
      backdropFilter: "blur(6px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    }}
  >
    <div
      style={{
        background: "#fff",
        width: "420px",
        maxWidth: "95%",
        borderRadius: "18px",
        padding: "25px 30px",
        boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
      }}
    >
      <h3 style={{ marginBottom: "15px" }}>
        ✅ Complete Task
      </h3>

      <textarea
        value={completeComment}
        onChange={(e) =>
          setCompleteComment(e.target.value)
        }
        placeholder="Why are you completing this task?"
        style={{
          width: "100%",
          height: "80px",
          padding: "10px",
          borderRadius: "8px",
          border: "1px solid #ddd",
          marginBottom: "15px",
        }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "10px",
        }}
      >
        <button
  onClick={submitCompleteTask}
  style={{
    background:
      "linear-gradient(135deg,#28a745,#20c997)",
    color: "#fff",
    border: "none",
    padding: "8px 16px",
    borderRadius: "25px",
    cursor: "pointer",
  }}
>
  Confirm
</button>
        <button
          onClick={() => {
            setShowCompleteModal(false);
            setCompleteComment("");
          }}
          style={{
            background: "#f1f1f1",
            border: "none",
            padding: "8px 16px",
            borderRadius: "25px",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}

export default EmployeeWorkload;
