import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AUTH_API } from "../../utils/api"; // ✅ use AUTH_API
import "../../styles/employeeTaskHistory.css";

function EmployeeTaskHistory() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState("");

  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

  // Initialize search from URL
  useEffect(() => {
    if (urlSearch) setSearch(urlSearch);
  }, [urlSearch]);

  // Load tasks on mount
  useEffect(() => {
    loadMyTasks();
    // eslint-disable-next-line
  }, []);

  /* =========================
     FETCH TASK HISTORY
  ========================= */
  const loadMyTasks = async () => {
    try {
      setLoading(true);
      const { data } = await AUTH_API.get("/tasks/my/history");
      setTasks(data);
    } catch (err) {
      console.error("LOAD TASK HISTORY ERROR:", err);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter + sort tasks
  const filteredTasks = tasks
    .filter((task) =>
      `${task.title} ${task.project_name || ""} ${task.status}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const order = { todo: 1, "in-progress": 2, completed: 3 };
      return (order[a.status] || 0) - (order[b.status] || 0);
    });

  if (loading) return <p>Loading task history...</p>;

  return (
    <div className="employee-task-history-page">
      <div className="employee-task-history-header">
        <h2>📜 My Task History</h2>

        <input
          type="text"
          className="task-history-search"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredTasks.length === 0 ? (
        <p className="no-history">No matching tasks found.</p>
      ) : (
        <table className="employee-task-history-table">
          <thead>
  <tr>
    <th>Sr. No.</th>
    <th>Project</th>
    <th>Task</th>
    <th>Status</th>
    <th>Start Date</th>
    <th>Due Date</th>
    <th>Reassignment</th>
  </tr>
</thead>

         <tbody>
  {filteredTasks.map((task, index) => {
    const isOverdue =
      task.due_date &&
      new Date(task.due_date) < new Date() &&
      task.status !== "completed";

    const isReassignedFromMe =
      task.from_user_id === loggedInUser?.id;

    const isReassignedToMe =
      task.to_user_id === loggedInUser?.id;

    return (
      <tr key={task.id}>
        <td>{index + 1}</td>

        <td>{task.project_name || "—"}</td>
        <td>{task.title}</td>

        <td>
          <span className={`task-status ${task.status}`}>
            {task.status}
          </span>
        </td>

        <td>
          {task.start_date
            ? new Date(task.start_date).toLocaleDateString()
            : "—"}
        </td>

        <td style={{ color: isOverdue ? "red" : "black" }}>
          {task.due_date
            ? new Date(task.due_date).toLocaleDateString()
            : "—"}
        </td>

        <td>
          {task.from_user_name && task.to_user_name ? (
            <div>
              {isReassignedFromMe && (
                <span style={{ color: "#d32f2f" }}>
                  Reassigned to {task.to_user_name}
                </span>
              )}

              {isReassignedToMe && (
                <span style={{ color: "#2e7d32" }}>
                  Reassigned from {task.from_user_name}
                </span>
              )}

              {!isReassignedFromMe && !isReassignedToMe && (
                <span>
                  {task.from_user_name} ➝ {task.to_user_name}
                </span>
              )}

              <br />
              <small style={{ color: "#777" }}>
                {task.reassigned_at
                  ? new Date(task.reassigned_at).toLocaleDateString()
                  : ""}
              </small>
            </div>
          ) : (
            "—"
          )}
        </td>
      </tr>
    );
  })}
</tbody>
        </table>
      )}
    </div>
  );
}

export default EmployeeTaskHistory;
