import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AUTH_API } from "../../utils/api"; // use your api.js
import "../../styles/managerDailyStatus.css"


function ProjectTasks() {

  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [priorities, setPriorities] = useState([]);

  const [filterProjectId, setFilterProjectId] = useState("all");
  const [actionComment, setActionComment] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showReassignForm, setShowReassignForm] = useState(false);
  const [reassignTaskData, setReassignTaskData] = useState(null);
  const [extendTask, setExtendTask] = useState(null);
  const [newDueDate, setNewDueDate] = useState("");
  const [extendComment, setExtendComment] = useState("");
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completeTaskData, setCompleteTaskData] = useState(null);
  const [completeComment, setCompleteComment] = useState("");
  const [deleteTaskId, setDeleteTaskId] = useState(null);
  const [hoveredStatuses, setHoveredStatuses] = useState({});
const [taskHistoryMap, setTaskHistoryMap] = useState({});
const [taskTimelineMap, setTaskTimelineMap] = useState({});

 const [formData, setFormData] = useState({
  id: null,
  title: "",
  project_id: "",
  assigned_to: "",
  secondary_employees: [],
  showSecondaryDropdown: false,
  start_date: "",
  due_date: "",
  priority: "medium",
  status: "todo",
  description: "",
  attachment: null,
});
  const navigate = useNavigate();

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    const loadData = async () => {
      try {
        const dashRes = await AUTH_API.get("/manager/dashboard");
        const taskRes = await AUTH_API.get("/tasks");

        setProjects(dashRes.data.projects || []);
        setEmployees(dashRes.data.employees || []);
        setTasks(taskRes.data || []);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load data");
      }
    };

    const loadMaster = async () => {
      try {
        const [statusRes, priorityRes] = await Promise.all([
          AUTH_API.get("/tasks/task-statuses"),
          AUTH_API.get("/tasks/task-priorities"),
        ]);

        setStatuses(statusRes.data || []);
        setPriorities(priorityRes.data || []);
      } catch (err) {
        console.error(err);
      }
    };

    loadData();
    loadMaster();
  }, []);


  /* ================= HELPERS ================= */
  const projectName = (id) => projects.find((p) => p.id === id)?.title || "";
  const employeeName = (id) => employees.find((e) => e.id === id)?.name || "";
  const attachmentLink = (filename) => filename ? `${AUTH_API.defaults.baseURL}/uploads/${filename}` : "";

  /* ================= FORM ================= */
  const openForm = (task = null) => {
    if (task) {
      setFormData({
  id: task.id,
  title: task.title,
  project_id: task.project_id,
  assigned_to: task.assigned_to,
  secondary_employees: task.secondary_employees || [],
  start_date: task.start_date || "",
  due_date: task.due_date || "",
  priority: task.priority || "medium",
  status: task.status || "todo",
  description: task.description || "",
  attachment: null,
});
    } else {
      setFormData({
        id: null,
        title: "",
        project_id: "",
        assigned_to: "",
        secondary_employees: [],
        start_date: "",
        due_date: "",
        priority: "medium",
        status: "todo",
        description: "",
        attachment: null,
      });
    }
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setFormData({
      id: null,
      title: "",
      project_id: "",
      assigned_to: "",
      secondary_employees: [],
      start_date: "",
      due_date: "",
      priority: "medium",
      status: "todo",
      description: "",
      attachment: null,
    });
  };

  /* ================= CREATE TASK ================= */
  const createTask = async () => {
    if (!formData.title || !formData.project_id || !formData.assigned_to || !formData.start_date || !formData.due_date) {
      toast.warning("Title, Project, Employee, Start Date, and Due Date are required");
      return;
    }

    try {
      const formPayload = new FormData();
      Object.entries(formData).forEach(([key, value]) => {

  if (key === "secondary_employees") return;

  if (value !== null) {
    formPayload.append(key, value);
  }
});

formPayload.set(
  "secondary_employees",
  JSON.stringify(
    formData.secondary_employees.map(Number)
  )
);

      await AUTH_API.post("/tasks", formPayload);

      const employee = employees.find((e) => e.id === Number(formData.assigned_to));
      toast.success(`📧 Task assigned to ${employee?.name}. Email sent to ${employee?.email}`);

      const taskRes = await AUTH_API.get("/tasks");
      setTasks(Array.isArray(taskRes.data) ? taskRes.data : []);

      closeForm();
    } catch (err) {
      console.error(err);
      toast.error("Cannot assign task to a completed project");
    }
  };

  /* ================= UPDATE TASK ================= */
  const updateTask = async () => {
  if (!formData.title || !formData.project_id || !formData.priority) {
    toast.warning("Title, Project, and Priority are required");
    return;
  }

  try {
    const formPayload = new FormData();
    formPayload.append("title", formData.title);
    formPayload.append("project_id", formData.project_id);
    formPayload.append("priority", formData.priority);
    formPayload.append("status", formData.status); // ✅ ADD THIS
    formPayload.append("description", formData.description || "");
    formPayload.append(
  "secondary_employees",
  JSON.stringify(
    formData.secondary_employees.map(Number)
  )
);

    if (formData.attachment) {
      formPayload.append("attachment", formData.attachment);
    }

    await AUTH_API.put(`/tasks/${formData.id}`, formPayload);

    setTasks((prev) =>
      prev.map((t) =>
        t.id === formData.id
          ? {
              ...t,
              title: formData.title,
              project_id: formData.project_id,
              priority: formData.priority,
              status: formData.status, // ✅ update state bhi
              description: formData.description,
            }
          : t
      )
    );

    toast.success("✏ Task updated successfully");
    closeForm();
  } catch (err) {
    console.error(err);
    toast.error("Failed to update task");
  }
};

  /* ================= MARK COMPLETE ================= */
  const markComplete = (task) => {
    if (task.status === "completed") return;
    setCompleteTaskData(task);
    setShowCompleteModal(true);
  };

  const submitCompleteTask = async () => {
    if (!completeComment) {
      toast.warning("Comment is required");
      return;
    }

    try {
      await AUTH_API.put(`/tasks/${completeTaskData.id}/status`, { status: "completed" });
      setTasks((prev) =>
        prev.map((t) =>
          t.id === completeTaskData.id ? { ...t, status: "completed", progress: 100 } : t
        )
      );
      toast.success("✅ Task completed successfully");
      setShowCompleteModal(false);
      setCompleteComment("");
      setCompleteTaskData(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to mark complete");
    }
  };

  /* ================= REASSIGN TASK ================= */
  const openReassignForm = (task) => {
    setReassignTaskData(task);
    setShowReassignForm(true);
  };

  const closeReassignForm = () => {
    setReassignTaskData(null);
    setShowReassignForm(false);
  };

  const submitReassign = async () => {
    if (!reassignTaskData.assigned_to) {
      toast.warning("Select an employee");
      return;
    }

    try {
      const formPayload = new FormData();
      Object.entries(reassignTaskData).forEach(([key, value]) => {
        if (value !== null && key !== "id") formPayload.append(key, value);
      });
      formPayload.append("comment", actionComment);

      await AUTH_API.put(`/tasks/${reassignTaskData.id}`, formPayload);

      setTasks((prev) =>
        prev.map((t) =>
          t.id === reassignTaskData.id ? { ...t, assigned_to: Number(reassignTaskData.assigned_to) } : t
        )
      );

      const employee = employees.find((e) => e.id === Number(reassignTaskData.assigned_to));
      toast.info(`🔄 Task reassigned to ${employee?.name}. Email sent to ${employee?.email}`);

      closeReassignForm();
      setActionComment("");
    } catch {
      toast.error("Failed to reassign task");
    }
  };

  /* ================= DELETE TASK ================= */
  const openDeleteModal = (id) => {
    setDeleteTaskId(id);
  };

  const confirmDeleteTask = async () => {
    try {
      await AUTH_API.delete(`/tasks/${deleteTaskId}`);
      setTasks((prev) => prev.filter((t) => t.id !== deleteTaskId));
      toast.success("🗑 Task deleted successfully");
      setDeleteTaskId(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete task");
    }
  };
 const formatDateInput = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return isNaN(d) ? "" : d.toLocaleDateString("en-CA");
  };
  /* ================= EXTEND DUE DATE ================= */
  const extendDueDate = (task) => {
    setExtendTask(task);
  setNewDueDate(formatDateInput(task.due_date));
  setExtendComment(""); 
  fetchTaskTimeline(task.id);
  };

  const submitExtendDueDate = async () => {
  if (!newDueDate) {
    toast.warning("Please select new due date");
    return;
  }
  if (!extendComment) {
    toast.warning("Please enter reason for extension");
    return;
  }

  try {
    await AUTH_API.put(`/tasks/${extendTask.id}`, {
      due_date: newDueDate,
      extend_comment: extendComment,
    });

    toast.success("Date extended");

    // ✅ STEP 1: clear old timeline cache
    setTaskTimelineMap((prev) => {
      const updated = { ...prev };
      delete updated[extendTask.id];
      return updated;
    });

    // ✅ STEP 2: refetch fresh timeline
    await fetchTaskTimeline(extendTask.id);

    setExtendTask(null);
    setExtendComment("");
    setNewDueDate("");
  } catch (err) {
    console.error(err);
    toast.error("Failed to extend due date");
  }
};
  /* ================= FILTER ================= */
  const visibleTasks =
    filterProjectId === "all"
      ? tasks
      : tasks.filter((t) => t.project_id === Number(filterProjectId));

  
 const fetchRecentStatuses = async (employeeId, taskId) => {
  // Check if we already have filtered statuses for this task
  if (hoveredStatuses[`${employeeId}_${taskId}`]) return;

  try {
    const res = await AUTH_API.get(`/daily-status/user/${employeeId}`);
    let data = res.data || [];

    // Sort by date descending
    data.sort((a, b) => new Date(b.status_date) - new Date(a.status_date));

    // Filter by the task ID
    const filtered = data.filter((s) => Number(s.task_id) === Number(taskId));

    setHoveredStatuses((prev) => ({
      ...prev,
      [`${employeeId}_${taskId}`]: filtered.slice(0, 3), // show top 3
    }));
  } catch {
    setHoveredStatuses((prev) => ({
      ...prev,
      [`${employeeId}_${taskId}`]: [],
    }));
  }
};
const fetchTaskHistory = async (taskId) => {
  if (taskHistoryMap[taskId]) return; // already fetched

  try {
    const res = await AUTH_API.get(`/tasks/${taskId}/reassign-history`);

    setTaskHistoryMap((prev) => ({
      ...prev,
      [taskId]: res.data || [],
    }));
  } catch {
    setTaskHistoryMap((prev) => ({
      ...prev,
      [taskId]: [],
    }));
  }
};
  /* ================= FORMAT DATE ================= */
 const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return isNaN(d) ? "-" : d.toLocaleDateString("en-CA");
};
const fetchTaskTimeline = async (taskId) => {
  if (taskTimelineMap[taskId]) return;

  try {
    const res = await AUTH_API.get(`/tasks/${taskId}/timeline`);

    setTaskTimelineMap((prev) => ({
      ...prev,
      [taskId]: res.data || [],
    }));
  } catch {
    setTaskTimelineMap((prev) => ({
      ...prev,
      [taskId]: [],
    }));
  }
};
const SecondaryStatus = ({
  employeeId,
  taskId,
  employeeName
}) => {

  const [statuses, setStatuses] = useState([]);

  useEffect(() => {

    const load = async () => {

      try {

        const res = await AUTH_API.get(
          `/daily-status/user/${employeeId}`
        );

        let data = res.data || [];

        data.sort(
          (a, b) =>
            new Date(b.status_date) -
            new Date(a.status_date)
        );

        const filtered = data.filter(
          (s) => Number(s.task_id) === Number(taskId)
        );

        setStatuses(filtered.slice(0, 3));

      } catch {
        setStatuses([]);
      }
    };

    load();

  }, [employeeId, taskId]);

  return (
    <div style={{ marginTop: "12px" }}>

      <strong>
        👥 {employeeName}
      </strong>

      <div>
        {statuses.length > 0 ? (
          statuses.map((s, i) => (
            <div key={i} style={{ marginTop: "5px" }}>
              • {s.work_description || "-"} <br />

              <small>
                {new Date(
                  s.created_at
                ).toLocaleDateString()} |{" "}
                {s.work_hours || 0}h
              </small>
            </div>
          ))
        ) : (
          <div>No recent work</div>
        )}
      </div>

    </div>
  );
};
  /* ================= STYLES ================= */
  const styles = {
    page: { padding: "20px", fontFamily: "Arial, sans-serif" },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "10px",
      marginBottom: "20px",
    },
    button: {
      padding: "8px 14px",
      margin: "2px",
      cursor: "pointer",
      borderRadius: "6px",
      border: "none",
      backgroundColor: "#007BFF",
      color: "white",
      fontWeight: "bold",
    },
    form: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      padding: "15px",
      border: "1px solid #ccc",
      borderRadius: "10px",
      marginBottom: "20px",
      maxWidth: "400px",
      backgroundColor: "#f9f9f9",
    },
    input: {
      padding: "8px",
      borderRadius: "6px",
      border: "1px solid #ccc",
      fontSize: "14px",
    },
    select: {
      padding: "8px",
      borderRadius: "6px",
      border: "1px solid #ccc",
      fontSize: "14px",
    },
    tableWrapper: {
    width: "100%",
  },
    table: { width: "100%",minWidth:"900px", borderCollapse: "collapse", marginTop: "20px" ,overflowX:"visible"},
    th: {
      borderBottom: "2px solid #ddd",
      padding: "10px",
      textAlign: "left",
     backgroundColor: "var(--table-header-bg)",
    color: "var(--modal-text)",
    whiteSpace: "nowrap",
    },
    td: { borderBottom: "1px solid #eee", padding: "10px",whiteSpace: "nowrap" ,overflow:"visible"},
    actions: { display: "flex", gap: "5px" ,flexWrap:"wrap"},
  };

  const modalInput = {
    width: "100%",
    padding: "8px 10px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    marginBottom: "10px",
    outline: "none"
  };

  const primaryBtn = {
    padding: "8px 16px",
    borderRadius: "25px",
    border: "none",
    cursor: "pointer",
    fontWeight: "500",
    background: "linear-gradient(135deg, #6c63ff, #4e54c8)",
    color: "white"
  };

  const secondaryBtn = {
    padding: "8px 16px",
    borderRadius: "25px",
    border: "none",
    cursor: "pointer",
    fontWeight: "500",
    background: "#f1f1f1",
    color: "#333"
  };

  /* ================= UI ================= */
  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2>Project Tasks</h2>
        <button style={styles.button} onClick={() => openForm()}>➕ Assign Task</button>
      </div>

      {/* ASSIGN / EDIT FORM */}
{showForm && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.45)",
      backdropFilter: "blur(6px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000
    }}
  >
    <div
      style={{
        background: "var(--modal-bg)",
        color: "var(--modal-text)",
        width: "500px",
        maxHeight: "90vh",
        overflowY: "auto",
        borderRadius: "18px",
        padding: "25px 30px",
        boxShadow: "0 15px 40px rgba(0,0,0,0.25)"
      }}
    >
      <h3 style={{ marginBottom: "15px" }}>
        {formData.id ? "✏ Update Task" : "➕ Create Task"}
      </h3>

      {/* Shared Input Style */}
      {(() => {
        const modalInput = {
          width: "100%",
          padding: "10px 12px",
          borderRadius: "10px",
          border: "1px solid var(--input-border)",
          fontSize: "14px",
          marginBottom: "12px",
          outline: "none",
          backgroundColor: "var(--input-bg)",
          color: "var(--input-text)",
          transition: "all 0.2s ease"
        };

        return (
          <>
            <input
              style={modalInput}
              placeholder="Task title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />

            <select
              style={modalInput}
              value={formData.project_id}
              onChange={(e) =>
                setFormData({ ...formData, project_id: e.target.value })
              }
            >
              <option value="">Select Project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>

            <select
              style={{
                ...modalInput,
                opacity: formData.id ? 0.6 : 1,
                cursor: formData.id ? "not-allowed" : "pointer"
              }}
              value={formData.assigned_to}
              disabled={!!formData.id}
              onChange={(e) =>
                setFormData({ ...formData, assigned_to: e.target.value })
              }
            >
              <option value="">Primary Employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </select>
<div style={{ position: "relative" }}>

  {/* DROPDOWN BUTTON */}
  <div
    onClick={() =>
      setFormData((prev) => ({
        ...prev,
        showSecondaryDropdown: !prev.showSecondaryDropdown,
      }))
    }
    style={{
      ...modalInput,
      cursor: "pointer",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <span>
      {formData.secondary_employees.length > 0
        ? `${formData.secondary_employees.length} selected`
        : "Select Secondary Employees"}
    </span>

    <span>▼</span>
  </div>

  {/* DROPDOWN LIST */}
  {formData.showSecondaryDropdown && (
    <div
      style={{
        position: "absolute",
        width: "100%",
        maxHeight: "180px",
        overflowY: "auto",
        background: "#fff",
        border: "1px solid #ddd",
        borderRadius: "8px",
        zIndex: 999,
        marginTop: "5px",
      }}
    >
      {employees
        .filter(
          (emp) =>
            Number(emp.id) !== Number(formData.assigned_to)
        )
        .map((emp) => {
          const isSelected = formData.secondary_employees.includes(emp.id);

          return (
            <div
              key={emp.id}
              onClick={() => {
                setFormData((prev) => {
                  const exists = prev.secondary_employees.includes(emp.id);

                  return {
                    ...prev,
                    secondary_employees: exists
                      ? prev.secondary_employees.filter((id) => id !== emp.id)
                      : [...prev.secondary_employees, emp.id],
                  };
                });
              }}
              style={{
                padding: "8px 10px",
                cursor: "pointer",
                background: isSelected ? "#4e54c8" : "white",
                color: isSelected ? "white" : "#333",
              }}
            >
              {emp.name}
            </div>
          );
        })}
    </div>
  )}
</div>
<label>Start Date</label>
<input
  type="date"
  style={modalInput}
  value={formData.start_date}
  disabled={!!formData.id}
  onChange={(e) =>
    setFormData({
      ...formData,
      start_date: e.target.value,
    })
  }
/>
<label>Due Date</label>
            <input
              type="date"
              style={{
                ...modalInput,
                opacity: formData.id ? 0.6 : 1,
                cursor: formData.id ? "not-allowed" : "pointer"
              }}
              value={formData.due_date}
              disabled={!!formData.id}
              onChange={(e) =>
                setFormData({ ...formData, due_date: e.target.value })
              }
            />

           <select
  style={{
    ...modalInput,
    opacity: formData.id ? 0.6 : 1,
    cursor: formData.id ? "not-allowed" : "pointer"
  }}
  value={formData.status}
  disabled={!!formData.id}   // ✅ important
  onChange={(e) =>
    setFormData({ ...formData, status: e.target.value })
  }
>
  <option value="">Select Status</option>
  {statuses.map((s) => (
    <option key={s.id} value={s.name}>
      {s.name}
    </option>
  ))}
</select>
<select
  value={formData.priority}
  onChange={(e) =>
    setFormData({ ...formData, priority: e.target.value })
  }
>
  <option value="">Select Priority</option>
  {priorities.map((p) => (
    <option key={p.id} value={p.name}>
      {p.name}
    </option>
  ))}
</select>
            <textarea
              style={{ ...modalInput, height: "80px" }}
              placeholder="Description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />

            <input
              type="file"
              style={modalInput}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  attachment: e.target.files[0]
                })
              }
            />

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "20px"
              }}
            >
              <button
                style={primaryBtn}
                onClick={formData.id ? updateTask : createTask}
              >
                {formData.id ? "Update" : "Save"}
              </button>

              <button style={secondaryBtn} onClick={closeForm}>
                Cancel
              </button>
            </div>
          </>
        );
      })()}
    </div>
  </div>
)}

{showCompleteModal && completeTaskData && (
  <div style={{
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    backdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000
  }}>
    <div style={{
     background: "var(--modal-bg)",
color: "var(--modal-text)",

      width: "420px",
      maxWidth: "95%",
      borderRadius: "18px",
      padding: "25px 30px",
      boxShadow: "0 15px 40px rgba(0,0,0,0.15)"
    }}>
      <h3 style={{ marginBottom: "15px" }}>
        ✅ Complete Task
      </h3>

      <p style={{ fontSize: "14px", marginBottom: "10px", color: "#666" }}>
        {completeTaskData.title}
      </p>

      <textarea
        style={{
          width: "100%",
          padding: "8px 10px",
          borderRadius: "8px",
          border: "1px solid #ddd",
          fontSize: "14px",
          marginBottom: "15px",
          outline: "none",
          height: "70px"
        }}
        placeholder="Why are you completing this task?"
        value={completeComment}
        onChange={(e) => setCompleteComment(e.target.value)}
      />

      <div style={{
        display: "flex",
        justifyContent: "flex-end",
        gap: "10px"
      }}>
        <button
          style={{
            padding: "8px 16px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            fontWeight: "500",
            background: "linear-gradient(135deg, #28a745, #20c997)",
            color: "white"
          }}
          onClick={submitCompleteTask}
        >
          Confirm
        </button>

        <button
          style={{
            padding: "8px 16px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            fontWeight: "500",
            background: "#f1f1f1",
            color: "#333"
          }}
          onClick={() => {
            setShowCompleteModal(false);
            setCompleteComment("");
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

      {/* REASSIGN TASK FORM */}
    {showReassignForm && reassignTaskData && (
  <div style={{
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    backdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000
  }}>
    <div style={{
     background: "var(--modal-bg)",
color: "var(--modal-text)",

      width: "480px",
      maxWidth: "95%",
      borderRadius: "18px",
      padding: "25px 30px",
      boxShadow: "0 15px 40px rgba(0,0,0,0.15)"
    }}>
      <h3 style={{ marginBottom: "15px" }}>
        🔁 Reassign Task: {reassignTaskData.title}
      </h3>

      <textarea
        style={{ ...modalInput, height: "70px" }}
        placeholder="Comment (required)"
        value={actionComment}
        onChange={(e) => setActionComment(e.target.value)}
      />

      <select
        style={modalInput}
        value={reassignTaskData.assigned_to}
        onChange={(e) =>
          setReassignTaskData({ ...reassignTaskData, assigned_to: e.target.value })
        }
      >
        <option value="">Select Employee</option>
        {employees
          .filter(
            (e) =>
              e.department_id ===
              projects.find((p) => p.id === reassignTaskData.project_id)?.department_id
          )
          .map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
      </select>

      <input
        type="file"
        style={modalInput}
        onChange={(e) =>
          setReassignTaskData({ ...reassignTaskData, attachment: e.target.files[0] })
        }
      />

      <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
        <button style={primaryBtn} onClick={submitReassign}>
          Save
        </button>
        <button style={secondaryBtn} onClick={closeReassignForm}>
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

   {extendTask && (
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
       background: "var(--modal-bg)",
color: "var(--modal-text)",

        width: "420px",
        maxWidth: "95%",
        borderRadius: "18px",
        padding: "25px 30px",
        boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
        animation: "fadeInScale 0.3s ease",
      }}
    >
      <h3
        style={{
          marginBottom: "15px",
          fontSize: "20px",
          fontWeight: "600",
      color: "var(--modal-subtext)"

        }}
      >
        📅 Extend Due Date
      </h3>

      <p style={{ margin: "6px 0", fontSize: "14px", color: "#555" }}>
       <strong>Previous Due Date:</strong>{" "}
{new Date(extendTask.due_date).toLocaleDateString("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric"
})}
      </p>
      <div style={{ marginTop: "20px" }}>
  <strong>Activity Timeline</strong>

  <div style={{
    marginTop: "10px",
    maxHeight: "200px",
    overflowY: "auto",
    paddingRight: "5px"
  }}>
    {taskTimelineMap[extendTask.id] ? (
      taskTimelineMap[extendTask.id].length > 0 ? (
        taskTimelineMap[extendTask.id]
  ?.filter(item => item.type === "due_date")   // 👈 ONLY extend
  .map((item, i) => (
          <div key={i} style={{
            display: "flex",
            gap: "10px",
            marginBottom: "12px",
            alignItems: "flex-start"
          }}>
            
            {/* ICON */}
            <div>
              {item.type === "reassign" && "🔁"}
              {item.type === "due_date" && "📅"}
              {item.type === "status" && "✅"}
              {item.type === "comment" && "💬"}
            </div>

            {/* CONTENT */}
            <div style={{ fontSize: "13px" }}>
              <div style={{ fontWeight: "500" }}>
                {item.message}
              </div>

              <div style={{ fontSize: "11px", color: "#666" }}>
                {item.user} • {formatDate(item.created_at)}
              </div>

              {item.comment && (
                <div style={{ fontSize: "12px", marginTop: "2px" }}>
                  📝 {item.comment}
                </div>
              )}
            </div>

          </div>
        ))
      ) : (
        <p style={{ fontSize: "13px" }}>No activity</p>
      )
    ) : (
      <p style={{ fontSize: "13px" }}>Loading...</p>
    )}
  </div>
</div>
      <label
        style={{
          display: "block",
          marginTop: "15px",
          marginBottom: "5px",
          fontWeight: "500",
          fontSize: "14px",
          color: "#333",
        }}
      >
        New Due Date
      </label>

      <input
        type="date"
        value={newDueDate}
        min={extendTask.due_date}
        onChange={(e) => setNewDueDate(e.target.value)}
        style={{
          width: "100%",
          padding: "8px 10px",
          borderRadius: "8px",
          border: "1px solid #ddd",
          fontSize: "14px",
          outline: "none",
        }}
      />

      <label
        style={{
          display: "block",
          marginTop: "15px",
          marginBottom: "5px",
          fontWeight: "500",
          fontSize: "14px",
          color: "#333",
        }}
      >
        Reason for Extension
      </label>

      <textarea
        value={extendComment}
        onChange={(e) => setExtendComment(e.target.value)}
        placeholder="Enter reason..."
        style={{
          width: "100%",
          padding: "8px 10px",
          borderRadius: "8px",
          border: "1px solid #ddd",
          fontSize: "14px",
          resize: "none",
          height: "70px",
          outline: "none",
        }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "10px",
          marginTop: "20px",
        }}
      >
        <button
          onClick={submitExtendDueDate}
          style={{
            padding: "8px 16px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            fontWeight: "500",
            background: "linear-gradient(135deg, #6c63ff, #4e54c8)",
            color: "white",
          }}
        >
          Submit
        </button>

        <button
          onClick={() => setExtendTask(null)}
          style={{
            padding: "8px 16px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            fontWeight: "500",
            background: "#f1f1f1",
            color: "#333",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}
{deleteTaskId && (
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
      background: "var(--modal-bg)",
color: "var(--modal-text)",

        width: "380px",
        borderRadius: "18px",
        padding: "25px",
        boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
        textAlign: "center",
      }}
    >
      <h3 style={{ marginBottom: "10px" }}>🗑 Delete Task</h3>
      <p style={{ fontSize: "14px", color: "#666" }}>
        Are you sure you want to delete this task?
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "15px",
          marginTop: "20px",
        }}
      >
        <button
          onClick={confirmDeleteTask}
          style={{
            padding: "8px 18px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            background: "linear-gradient(135deg, #dc3545, #b52a37)",
            color: "white",
            fontWeight: "500",
          }}
        >
          Delete
        </button>

        <button
          onClick={() => setDeleteTaskId(null)}
          style={{
            padding: "8px 18px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            background: "#f1f1f1",
            color: "#333",
            fontWeight: "500",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}


      {/* FILTER */}
      <select style={{ ...styles.select, maxWidth: "200px", marginTop: "10px" }} value={filterProjectId} onChange={(e) => setFilterProjectId(e.target.value)}>
        <option value="all">All Projects</option>
        {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
      </select>

      {/* TASK TABLE */}
      <div className="table-wrapper" style={styles.tableWrapper}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Project</th>
            <th style={styles.th}>Task</th>
            <th style={styles.th}>Employee</th>
            <th style={styles.th}>Start Date</th>
            <th style={styles.th}>Due Date</th>
            <th style={styles.th}>Priority</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Attachment</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visibleTasks.length === 0 ? (
            <tr>
              <td colSpan="8" align="center" style={styles.td}>No tasks found</td>
            </tr>
          ) : (
            visibleTasks.map((t) => (
              <tr key={t.id}>
                <td style={styles.td}>{projectName(t.project_id)}</td>
               <td
  style={{ position: "relative" }}
  className="task-cell"
  onMouseEnter={() => fetchTaskHistory(t.id)}
>
  {t.title}

  <div className="tooltip-box">
    <strong>Task: {t.title}</strong>
    <br />

    {taskHistoryMap[t.id] ? (
  taskHistoryMap[t.id].length > 0 ? (
    taskHistoryMap[t.id].map((h, i) => (
      <div key={i} style={{ marginTop: "6px" }}>
        🔄 
        <strong style={{ color: "#00d4ff" }}>
          {h.from_name}
        </strong>{" "}
        →{" "}
        <strong style={{ color: "#28a745" }}>
          {h.to_name}
        </strong>
        <br />
        <small>{h.comment || "No reason"}</small>
      </div>
    ))
  ) : (
    "No history"
  )
) : (
  "Loading..."
)}
  </div>
</td>
               <td
  style={{ position: "relative" }}
  className="employee-cell"
  onMouseEnter={() => fetchRecentStatuses(t.assigned_to, t.id)}
>
 <div>

  <strong>
    {employeeName(t.assigned_to)}
  </strong>

  {(() => {

    let secondary = [];

    try {

      if (Array.isArray(t.secondary_employees)) {
        secondary = t.secondary_employees;

      } else if (typeof t.secondary_employees === "string") {
        secondary = JSON.parse(t.secondary_employees || "[]");

      } else {
        secondary = [];
      }

    } catch {
      secondary = [];
    }

    secondary = secondary
      .flat()
      .filter(Boolean)
      .map(Number);

    return secondary.length > 0 ? (
      <div
        style={{
          marginTop: "4px",
          fontSize: "12px",
          color: "#666",
          lineHeight: "1.4"
        }}
      >
        <strong>Secondary:</strong>{" "}
        {secondary
          .map((id) => employeeName(id))
          .join(", ")}
      </div>
    ) : null;

  })()}
</div>

    {/* TOOLTIP */}
  <div className="tooltip-box">

  {/* PRIMARY EMPLOYEE */}
  <div style={{ marginBottom: "10px" }}>
    <strong>
      👤 {employeeName(t.assigned_to)}
    </strong>

    <div>
      {hoveredStatuses[`${t.assigned_to}_${t.id}`]
        ? hoveredStatuses[`${t.assigned_to}_${t.id}`].length > 0
          ? hoveredStatuses[
              `${t.assigned_to}_${t.id}`
            ].map((s, i) => (
              <div key={i} style={{ marginTop: "5px" }}>
                • {s.work_description || "-"} <br />

                <small>
                  {new Date(s.created_at).toLocaleDateString()} |{" "}
                  {s.work_hours || 0}h
                </small>
              </div>
            ))
          : "No recent work"
        : "Loading..."}
    </div>
  </div>

  {/* SECONDARY EMPLOYEES */}
  {(() => {

    let secondary = [];

    try {

      if (Array.isArray(t.secondary_employees)) {
        secondary = t.secondary_employees;

      } else if (typeof t.secondary_employees === "string") {
        secondary = JSON.parse(
          t.secondary_employees || "[]"
        );

      }

    } catch {
      secondary = [];
    }

    return secondary.map((secId) => (
      <SecondaryStatus
        key={secId}
        employeeId={secId}
        taskId={t.id}
        employeeName={employeeName(secId)}
      />
    ));

  })()}

</div>
</td>
<td style={styles.td}>
  {t.start_date || "-"}
</td>
                <td
  style={{
    ...styles.td,
    color:
      t.status === "completed"
        ? "green"
        : t.due_date && new Date(t.due_date) < new Date()
        ? "red"
        : "var(--modal-text)"
  }}
>
  {t.due_date || ""}
</td>
                <td style={styles.td}>{t.priority}</td>
                <td style={{ ...styles.td, color: t.status === "completed" ? "green" : t.status === "in-progress" ? "orange" : "blue" }}>{t.status}</td>
                <td style={styles.td}>
                  {t.attachment ? (
                    <a href={attachmentLink(t.attachment)} target="_blank" rel="noreferrer">📎 View</a>
                  ) : "-"}
                </td>
             <td style={{ position: "relative" }}>

  <details className="action-menu">

    <summary className="action-trigger">
      ⋮
    </summary>

    <div className="action-dropdown">

      <button onClick={() => openForm(t)}>
        ✏️ Edit
      </button>

      <button onClick={() => markComplete(t)}>
        ✅ Complete
      </button>

      <button onClick={() => extendDueDate(t)}>
        📅 Extend Date
      </button>

      <button onClick={() => openReassignForm(t)}>
        🔁 Reassign
      </button>

      <button onClick={() => openDeleteModal(t.id)}>
        🗑 Delete
      </button>

     <div className="daily-status-group">

  {/* PRIMARY */}
  <button
    onClick={() =>
     navigate("/manager/daily-status", {
  state: {
    employeeId: t.assigned_to,
    projectId: t.project_id,
    taskId: t.id, // ✅ add this
  },
})
    }
  >
    👤 {employeeName(t.assigned_to)}
  </button>

  {/* SECONDARY */}
  {(() => {

    let secondary = [];

    try {

      if (Array.isArray(t.secondary_employees)) {
        secondary = t.secondary_employees;

      } else if (
        typeof t.secondary_employees === "string"
      ) {
        secondary = JSON.parse(
          t.secondary_employees || "[]"
        );
      }

    } catch {
      secondary = [];
    }

    return secondary.map((secId) => (
      <button
        key={secId}
        onClick={() =>
         navigate("/manager/daily-status", {
  state: {
    employeeId: secId,
    projectId: t.project_id,
    taskId: t.id,
  },
})
        }
      >
        👥 {employeeName(secId)}
      </button>
    ));

  })()}

</div>

    </div>
  </details>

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

export default ProjectTasks;