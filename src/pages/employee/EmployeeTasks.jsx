import { useEffect, useState } from "react";
import { AUTH_API } from "../../utils/api"; // ✅ use AUTH_API
import "../../styles/employeeTasks.css";

function EmployeeTasks() {
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  /* =========================
     FETCH MY TASKS
  ========================= */
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await AUTH_API.get("/tasks/my");
        setMyTasks(data);
      } catch (err) {
        console.error("FETCH TASK ERROR:", err);
        alert("Failed to fetch tasks");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  /* =========================
     FILTER & SORT TASKS
  ========================= */
  const filteredTasks = myTasks
    .filter((task) => {
      const term = searchTerm.trim().toLowerCase();
      if (!term) return true;

      const title = task.title?.toLowerCase() || "";
      const status = task.status?.toLowerCase() || "";
      const project = task.projectName?.toLowerCase() || "";

      return title.includes(term) || status.includes(term) || project.includes(term);
    })
    .sort((a, b) => {
      const order = { todo: 1, "in-progress": 2 };
      const aOrder = order[a.status] || 3;
      const bOrder = order[b.status] || 3;
      return aOrder - bOrder;
    });

  return (
    <div className="employee-page">
      <div className="employee-page-content">
        <div
          className="employee-tasks-header"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "15px",
          }}
        >
          <h2>📝 My Tasks</h2>
          <input
            type="text"
            className="employee-task-search"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <p className="no-tasks">No tasks found</p>
        ) : (
          <table className="employee-tasks-table">
           <thead>
  <tr>
    <th>Sr. No.</th>
    <th>Project</th>
    <th>Task</th>
    <th>Priority</th>
    <th>Start Date</th>
    <th>Due Date</th>
    <th>Status</th>
    <th>Attachment</th>
  </tr>
</thead>
            <tbody>
  {filteredTasks.map((task, index) => (
    <tr key={task.id}>
      <td>{index + 1}</td>
      <td>{task.projectName || "—"}</td>
      <td>{task.title}</td>
      <td className={`priority ${task.priority}`}>{task.priority}</td>
      <td>
        {task.start_date
          ? new Date(task.start_date).toLocaleDateString()
          : "—"}
      </td>
      <td
        style={{
          color:
            task.due_date && new Date(task.due_date) < new Date()
              ? "red"
              : "black",
        }}
      >
        {task.due_date
          ? new Date(task.due_date).toLocaleDateString()
          : "-"}
      </td>
      <td className={`badge ${task.status}`}>{task.status}</td>
      <td>
        {task.attachment ? (
          <a
            href={`${AUTH_API.defaults.baseURL}/uploads/${task.attachment}`}
            target="_blank"
            rel="noopener noreferrer"
            className="attachment-link"
          >
            📎 View
          </a>
        ) : (
          "—"
        )}
      </td>
    </tr>
  ))}
</tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default EmployeeTasks;
