import { useState, useEffect,useCallback } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { AUTH_API as API } from "../../utils/api";
import "../../styles/projectDetails.css";
import { toast } from "react-toastify";
import { useRef } from "react";

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statuses, setStatuses] = useState([]);
const [priorities, setPriorities] = useState([]);
const [hoveredStatuses, setHoveredStatuses] = useState({});
const [taskHistoryMap, setTaskHistoryMap] = useState({});

const [editTask, setEditTask] = useState(null);

const [showReassignModal, setShowReassignModal] = useState(false);
const [reassignTaskData, setReassignTaskData] = useState(null);
const [actionComment, setActionComment] = useState("");

const [extendTask, setExtendTask] = useState(null);
const [newDueDate, setNewDueDate] = useState("");
const [extendComment, setExtendComment] = useState("");

const [showCompleteModal, setShowCompleteModal] = useState(false);
const [completeTaskData, setCompleteTaskData] = useState(null);
const [completeComment, setCompleteComment] = useState("");
const [completeDate, setCompleteDate] = useState("");
const [employeeFilter, setEmployeeFilter] = useState("all");
const [statusFilter, setStatusFilter] = useState("all");
const [priorityFilter, setPriorityFilter] = useState("all");
const [deleteTaskId, setDeleteTaskId] = useState(null);
const [taskTimelineMap, setTaskTimelineMap] = useState({});
const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
const [formData, setFormData] = useState({
  title: "",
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
const location = useLocation();
const passedProjectId = location.state?.projectId;
const safeArray = (arr) => (Array.isArray(arr) ? arr : []);

const fetchTasks = useCallback(async (projectId) => {
    if (!projectId) return;

    try {
      setLoading(true);
      const { data } = await API.get(`/projects/${projectId}/tasks`);
      setTasks(safeArray(data));
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, []);

const fetchEmployees = useCallback(async () => {
  try {
    const { data } = await API.get("/employees");
    setEmployees(safeArray(data)); // ✅ store ALL employees
  } catch {
    setEmployees([]);
  }
}, []);
  
  /* ================= LOAD DEPARTMENTS ================= */
  const fetchDepartments = async () => {
    try {
      const { data } = await API.get("/departments");
      setDepartments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch departments:", err.response?.data || err);
    }
  };

 const handleProjectSelect = useCallback(
  async (projectId) => {
    if (!projectId) return;

    if (projectId === "all") {
      setSelectedProject({ id: "all" });

      try {
        setLoading(true);

        const responses = await Promise.all(
          projects.map((p) => API.get(`/projects/${p.id}/tasks`))
        );

        const allTasks = responses
          .flatMap((res) => safeArray(res?.data))
          .filter(Boolean);

        setTasks(allTasks);
      } catch {
        setTasks([]);
      } finally {
        setLoading(false);
      }

      return;
    }

    const proj = projects.find(
      (p) => String(p.id) === String(projectId)
    );

    if (!proj) return;

    setSelectedProject(proj);
    localStorage.setItem("lastProjectId", projectId);

    fetchTasks(proj.id);
  },
  [projects, fetchTasks]
);

  /* ================= LOAD PROJECTS ================= */

const loadProjects = useCallback(async () => {
  try {
    const { data } = await API.get("/projects");
    const list = safeArray(data);
    setProjects(list);

    const selectedId =
      passedProjectId ||
      localStorage.getItem("lastProjectId") ||
      id ||
      "all";

    setSelectedProject(
      list.find((p) => String(p.id) === String(selectedId)) || { id: "all" }
    );

  } catch {}
}, [id,passedProjectId]);
useEffect(() => {
  if (!projects.length) return;

  if (selectedProject?.id === "all") {
    handleProjectSelect("all"); 
  } else if (selectedProject?.id) {
    fetchTasks(selectedProject.id);
  }

}, [projects, selectedProject?.id,handleProjectSelect,fetchTasks]); // 👈 IMPORTANT

  /* ================= INIT ================= */

  useEffect(() => {
  loadProjects();
  fetchDepartments();
  fetchEmployees();

  (async () => {
    try {
      const [s, p] = await Promise.all([
        API.get("/tasks/task-statuses"),
        API.get("/tasks/task-priorities"),
      ]);
      setStatuses(safeArray(s.data));
      setPriorities(safeArray(p.data));
    } catch {}
  })();

// eslint-disable-next-line react-hooks/exhaustive-deps
}, []);



  /* ================= FORMAT DATE ================= */
 const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return isNaN(d) ? "-" : d.toLocaleDateString("en-CA");
};
 const employeeName = (id) => {
  if (!id) return "-";

  const emp = employees.find(
    (e) => Number(e.id) === Number(id)
  );

  return emp ? emp.name : "Unknown";
};
  /* ================= FILTER TASKS ================= */
const filteredTasks = tasks
  .filter((t) => t)
  .filter((t) =>
    `${t?.title || ""} ${employeeName(t?.assigned_to) || ""} ${
      t?.status || ""
    } ${t?.priority || ""}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  )
  .filter(
    (t) =>
      employeeFilter === "all" ||
      String(t.assigned_to) === String(employeeFilter)
  )
  .filter(
  (t) =>
    statusFilter === "all" ||
    t.status === statusFilter
)
.filter(
  (t) =>
    priorityFilter === "all" ||
    t.priority === priorityFilter
)
  /* ================= ASSIGN TASK ================= */
  const openForm = () => {
    setEditTask(null);
    setFormData({
      title: "",
      assigned_to: "",
      secondary_employees:[],
      start_date: "",
      due_date: "",
      priority: "medium",
      status: "todo",
      description: "",
      attachment: null,
    });
    setShowForm(true);
  };

  const closeForm = () =>{ 
     setShowForm(false);
    setEditTask(null);
    };
 const formatDateInput = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return isNaN(d) ? "" : d.toLocaleDateString("en-CA");
  };
  const openEdit = (task) => {
  setEditTask(task);

setFormData({
  ...task,
  start_date: formatDateInput(task.start_date),
  due_date: formatDateInput(task.due_date),
  secondary_employees: task.secondary_employees || [],
  attachment: null,
});

  setShowForm(true);
};

useEffect(() => {
  console.log("Employees:", employees);
}, [employees]);// ✅ only this
const submitTask = async () => {

  if (saving) return;

  setSaving(true);
 if (
  !formData.title ||
  !formData.assigned_to ||
  !formData.start_date ||
  !formData.due_date
) {
    toast.warning("Title, Employee, Start Date, and Due Date are required");
    return;
  }

  try {
    const payload = new FormData();

Object.entries(formData).forEach(([key, value]) => {

  // ❌ SKIP secondary_employees
  if (key === "secondary_employees") return;

  if (key === "status" || key === "priority") {
    payload.append(key, value);

  } else if (
    value !== null &&
    value !== undefined &&
    value !== ""
  ) {
    payload.append(key, value);
  }
});

/* ✅ append ONLY ONCE */
payload.set(
  "secondary_employees",
  JSON.stringify(
    formData.secondary_employees.map(Number)
  )
);

    payload.append("project_id", selectedProject.id);
    payload.append("department_id", selectedProject.department_id);


    if (editTask) {
      await API.put(`/tasks/${editTask.id}`, payload);
      toast.success("✏ Task updated");
    } else {
      await API.post("/tasks", payload);
      toast.success("✅ Task assigned");
    }
    if (fileRef.current) {
  fileRef.current.value = "";
}
    fetchTasks(selectedProject.id);
    closeForm();
    setFormData({
  id: "",
  title: "",
  assigned_to: "",
  secondary_employees: [],
  showSecondaryDropdown: false,
  start_date: "",
  due_date: "",
  status: "",
  priority: "",
  description: "",
  attachment: null,
});

setEditTask(null);
setShowForm(false);

  } catch (err) {
    toast.error("Action failed");
  }
  finally {
    setSaving(false);
  }
};
const fetchRecentStatuses = async (employeeId, taskId) => {
  if (hoveredStatuses[`${employeeId}_${taskId}`]) return;

  try {
    const res = await API.get(`/daily-status/user/${employeeId}`);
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

  try {
    const res = await API.get(`/tasks/${taskId}/reassign-history`);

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
const markComplete = (task) => {
  if (task.status === "completed") return;
  setCompleteTaskData(task);
  setShowCompleteModal(true);
};

const submitCompleteTask = async () => {
  if (!completeComment) {
    toast.warning("Comment required");
    return;
  }

  try {
    await API.put(`/tasks/status/${completeTaskData.id}`, {
      status: "completed",
      comment: completeComment,
      date: completeDate || new Date().toISOString().split("T")[0], // use selected date or default to today
    });

    toast.success("Task completed");
    setShowCompleteModal(false);
    setCompleteComment("");
    setCompleteDate("");
    if (selectedProject?.id === "all") {
  handleProjectSelect("all");
} else {
  fetchTasks(selectedProject.id);
}
  } catch {
    toast.error("Failed");
  }
};
const openReassign = (task) => {
  setReassignTaskData(task);
  setShowReassignModal(true);
};

const submitReassign = async () => {
  if (!reassignTaskData.assigned_to || !actionComment) {
    toast.warning("Employee & comment required");
    return;
  }

  try {
    await API.put(`/tasks/${reassignTaskData.id}`, {
      assigned_to: reassignTaskData.assigned_to,
      comment: actionComment,
    });

    toast.success("Reassigned successfully");

    // ✅ CLEAR OLD HISTORY CACHE
    setTaskHistoryMap((prev) => {
      const updated = { ...prev };
      delete updated[reassignTaskData.id];
      return updated;
    });

    setShowReassignModal(false);
    setActionComment("");

    fetchTasks(selectedProject.id);

  } catch (err) {
    console.error(err);
    toast.error("Failed to reassign");
  }
};
const openExtendDate = (task) => {
  setExtendTask(task);
  setNewDueDate(formatDateInput(task.due_date));
  setExtendComment(""); 
  fetchTaskTimeline(task.id);
};

const submitExtendDueDate = async () => {
  if (!newDueDate || !extendComment) {
    toast.warning("Fill all fields");
    return;
  }

  try {
    await API.put(`/tasks/${extendTask.id}`, {
  due_date: newDueDate,
  extend_comment: extendComment,
});

toast.success("Date extended");

// ❗ CLEAR OLD CACHE
setTaskTimelineMap((prev) => {
  const updated = { ...prev };
  delete updated[extendTask.id];
  return updated;
});

// ❗ REFETCH NEW TIMELINE
await fetchTaskTimeline(extendTask.id);

setExtendTask(null);
setExtendComment("");
setNewDueDate("");

fetchTasks(selectedProject.id);

  } catch {
    toast.error("Failed");
  }
};
const openDeleteModal = (id) => {
    setDeleteTaskId(id);
  };

const deleteTask = async () => {
    try {
      await API.delete(`/tasks/${deleteTaskId}`);
      setTasks((prev) => prev.filter((t) => t.id !== deleteTaskId));
      toast.success("🗑 Task deleted successfully");
      setDeleteTaskId(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete task");
    }
  };
const fetchTaskTimeline = async (taskId) => {
  try {
    const res = await API.get(`/tasks/${taskId}/timeline`);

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

        const res = await API.get(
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
                  s.display_date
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
    <div className="project-details-container">
      <h2>Projects & Tasks</h2>
      <button
          onClick={() => navigate("/admin/task-calendar")}
        >
          📅
        </button>
      {/* PROJECT DROPDOWN */}
      <div className="project-dropdown">
        <select
  value={selectedProject ? selectedProject.id : "all"}
  onChange={(e) => handleProjectSelect(e.target.value)}
>
  <option value="all">All Projects</option>  {/* ✅ ADD THIS */}

  {projects.map((p) => (
    <option key={p.id} value={p.id}>
      {p.title || p.name || `Project ${p.id}`}
    </option>
  ))}
</select>
       {selectedProject && selectedProject.id !== "all" && (
  <button className="assign-btn" onClick={openForm}>
    ➕ Assign Task
  </button>
)}
      </div>

      {/* SEARCH BAR */}
      <div className="task-search">
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      {/* PROJECT INFO */}
{selectedProject?.id !== "all" && selectedProject && (
  <div className="project-info-row">
    <span>
      <b>Department:</b>{" "}
      {departments.find(
        (d) => d.id === selectedProject.department_id
      )?.name || "-"}
    </span>

    <span>
      <b>Status:</b> {selectedProject?.status || "-"}
    </span>

    {selectedProject?.start_date && selectedProject?.end_date && (
      <span>
        <b>Start:</b> {formatDate(selectedProject.start_date)} |{" "}
        <b>End:</b> {formatDate(selectedProject.end_date)}
      </span>
    )}
  </div>
)}

      {/* TASK TABLE */}
      {selectedProject && (
        <table className="tasks-table">
          <thead>
            <tr>
              <th>Sr No.</th>
              <th>Task Title</th>
             <th>
  Assigned To
  <div>
    <select
      value={employeeFilter}
      onChange={(e) => setEmployeeFilter(e.target.value)}
      style={{ width: "100%", marginTop: "5px" }}
    >
      <option value="all">All</option>
      {employees.map((emp) => (
        <option key={emp.id} value={emp.id}>
          {emp.name}
        </option>
      ))}
    </select>
  </div>
</th>

<th>
  Status
  <div>
    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
      style={{ width: "100%", marginTop: "5px" }}
    >
      <option value="all">All</option>
      {statuses.map((s) => (
        <option key={s.id} value={s.name}>
          {s.name}
        </option>
      ))}
    </select>
  </div>
</th>

<th>
  Priority
  <div>
    <select
      value={priorityFilter}
      onChange={(e) => setPriorityFilter(e.target.value)}
      style={{ width: "100%", marginTop: "5px" }}
    >
      <option value="all">All</option>
      {priorities.map((p) => (
        <option key={p.id} value={p.name}>
          {p.name}
        </option>
      ))}
    </select>
  </div>
</th>
              <th>Start Date</th>
              <th>Due Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: "center" }}>
                  Loading tasks...
                </td>
              </tr>
            ) : filteredTasks.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: "center" }}>
                  No tasks for this project
                </td>
              </tr>
            ) : (
              filteredTasks.map((t, index) => (
                <tr key={t.id}>
                  <td>{index + 1}</td>
                 <td
  className="task-cell"
  style={{ position: "relative" }}
  onMouseEnter={() => fetchTaskHistory(t.id)}
>
  {t.title || "-"}

  <div className="tooltip-box">
    <strong>Task: {t.title}</strong>

    <br />

    {taskHistoryMap[t.id] ? (
      taskHistoryMap[t.id].length > 0 ? (
        taskHistoryMap[t.id].map((h, i) => (
          <div key={i} style={{ marginTop: "6px" }}>
            🔄{" "}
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
  onMouseEnter={() =>
    fetchRecentStatuses(t.assigned_to, t.id)
  }
>
  <div>
    
    {/* PRIMARY EMPLOYEE */}
    <strong>
      {employeeName(t.assigned_to)}
    </strong>

    {/* SECONDARY EMPLOYEES */}
    {(() => {

      let secondary = [];

      try {

        // if already array
        if (Array.isArray(t.secondary_employees)) {
          secondary = t.secondary_employees;

        // if string from DB
        } else if (typeof t.secondary_employees === "string") {
          secondary = JSON.parse(t.secondary_employees || "[]");

        } else {
          secondary = [];
        }

      } catch {
        secondary = [];
      }

      // remove invalid values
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
                  {(s.display_date)} |{" "}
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
                  <td className={`status ${t?.status ? t.status.toLowerCase() : ""}`}>
  {t?.status || "-"}
</td>
                  <td>{t.priority || "-"}</td>
                  <td>{formatDate(t.start_date)}</td>
                  <td>
  <div className="due-date-wrapper">
    <div className="due-date">
      {formatDate(t.due_date)}
    </div>

    {t.status === "completed" && t.comment_date && (
      <>
        <div className="completed-date">
          ✓ Completed: {formatDate(t.comment_date)}
        </div>

        <div
          className={`delay-badge ${
            getDelayDays(t.due_date, t.comment_date) <= 0
              ? "on-time"
              : getDelayDays(t.due_date, t.comment_date) <= 2
              ? "slight-delay"
              : "late"
          }`}
        >
          {(() => {
            const delay = getDelayDays(
              t.due_date,
              t.comment_date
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
                  <td style={{ position: "relative" }}>

  <details className="action-menu">

    <summary className="action-trigger">
      ⋮
    </summary>

    <div className="action-dropdown">

      <button
  onClick={() => openEdit(t)}
  disabled={t.status?.toLowerCase() === "completed"}
>
  ✏️ Edit
</button>

<button
  onClick={() => markComplete(t)}
  disabled={t.status?.toLowerCase() === "completed"}
>
  ✅ Complete
</button>

<button
  onClick={() => openExtendDate(t)}
  disabled={t.status?.toLowerCase() === "completed"}
>
  📅 Extend Date
</button>

<button
  onClick={() => openReassign(t)}
  disabled={t.status?.toLowerCase() === "completed"}
>
  🔁 Reassign
</button>

      <button onClick={() => openDeleteModal(t.id)}>
        🗑 Delete
      </button>

      <div className="daily-status-group">

  {/* PRIMARY */}
  <button
    onClick={() =>
     navigate("/admin/daily-status", {
  state: {
    employeeId: t.assigned_to,
    projectId: selectedProject.id,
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
         navigate("/admin/daily-status", {
  state: {
    employeeId: secId,
    projectId: selectedProject.id,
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
      )}

  {/* ASSIGN TASK MODAL */}
  {showForm && selectedProject && (
  <div className="pt-modal-overlay">
    <div className="pt-modal pt-modal-scroll">

      <h3>➕ Assign Task</h3>

      <input
        className="pt-input"
        placeholder="Task Title"
        value={formData.title}
        onChange={(e) =>
          setFormData({ ...formData, title: e.target.value })
        }
      />
      <label>Primary Employee</label>
      <select
        className="pt-input"
        value={formData.assigned_to}
        disabled={!!editTask} 
        style={{
  opacity: editTask ? 0.6 : 1,
  cursor: editTask ? "not-allowed" : "pointer"
}}
        onChange={(e) =>
  setFormData({ ...formData, assigned_to: Number(e.target.value) })
}
      >
        <option value="">Assign Employee</option>
       {employees
  .map((emp) => (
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
  className="pt-input"
  value={formData.start_date}
  disabled={!!editTask}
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
        className="pt-input"
        value={formData.due_date}
        disabled={!!editTask}
        style={{
  opacity: editTask ? 0.6 : 1,
  cursor: editTask ? "not-allowed" : "pointer"
}}
        onChange={(e) =>
          setFormData({ ...formData, due_date: e.target.value })
        }
      />

      {/* STATUS */}
    <select
  style={{
    ...modalInput,
    opacity: formData.id ? 0.6 : 1,
    cursor: formData.id ? "not-allowed" : "pointer"
  }}
  value={formData.status}
  disabled={!!editTask}   // ✅ important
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

      {/* PRIORITY */}
      <select
        className="pt-input"
        value={formData.priority}
        onChange={(e) =>
          setFormData({ ...formData, priority: e.target.value })
        }
      >
        <option value="">Select Priority</option>
        {priorities.map((p) => (
          <option key={p.name} value={p.name}>
            {p.name}
          </option>
        ))}
      </select>

      <textarea
        className="pt-input"
        placeholder="Description"
        value={formData.description}
        onChange={(e) =>
          setFormData({ ...formData, description: e.target.value })
        }
      />

     <input
  ref={fileRef}
  type="file"
  className="pt-input"
  onChange={(e) =>
    setFormData({
      ...formData,
      attachment: e.target.files[0],
    })
  }
/>

      <div className="pt-actions">
        <button
  className="pt-save"
  onClick={submitTask}
  disabled={saving}
>
  {saving ? "Saving..." : "Save"}
</button>
        <button className="pt-cancel" onClick={closeForm}>
          Cancel
        </button>
      </div>
    </div>
  </div>
)}
{showCompleteModal &&  (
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
      <label>Completion Date</label>
      <input
        type="date"
        value={completeDate}
        onChange={(e) => setCompleteDate(e.target.value)}
        style={{
          width: "100%",
          padding: "8px 10px",
          borderRadius: "8px",
          border: "1px solid #ddd",
          fontSize: "14px",
          marginBottom: "15px"}}
      />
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
    {showReassignModal && (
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
        🔁 Reassign Task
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
  .map((e) => (
    <option key={e.id} value={e.id}>
      {e.name}
    </option>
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
        <button style={secondaryBtn} onClick={() => setShowReassignModal(false)}>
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
          onClick={deleteTask}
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
    </div>
  );
}