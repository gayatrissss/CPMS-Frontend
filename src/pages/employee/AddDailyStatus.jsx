import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_API } from "../../utils/api"; // ✅ use AUTH_API
import "../../styles/addDailyStatus.css";
import { toast } from "react-toastify";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AddDailyStatus() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const today = new Date().toISOString().split("T")[0];

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
  taskId: "",
  description: "",
  workHours: "",
  status: "",
  attachment: null,
});

  /* =========================
     AUTH CHECK + LOAD TASKS
  ========================= */
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    if (!user) return navigate("/login");

    fetchTasks();
    // eslint-disable-next-line
  }, []);

  /* =========================
     FETCH TASKS
  ========================= */
  const fetchTasks = async () => {
    try {
      setLoadingTasks(true);
      const { data } = await AUTH_API.get("/tasks/my");
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Task fetch error:", err);
      setTasks([]);
    } finally {
      setLoadingTasks(false);
    }
  };

  /* =========================
     AUTO-FILL TODAY'S STATUS
  ========================= */
  useEffect(() => {
    if (!form.taskId) return;

    const loadDailyStatus = async () => {
      try {
        const { data } = await AUTH_API.get(
          `/daily-status/daily?task_id=${form.taskId}&date=${today}`
        );

        if (data?.length > 0) {
          setForm((prev) => ({
  ...prev,
  description: data[0].work_description || "",
  workHours: data[0].work_hours || "",
  status: data[0].status || "todo",
  attachment: null,
}));
        } else {
          setForm((prev) => ({
  ...prev,
  description: "",
  workHours: "",
  status: "todo",
  attachment: null,
}));
        }
      } catch (err) {
        console.error("Error fetching existing status:", err);
      }
    };

    loadDailyStatus();
  }, [form.taskId, today]);

  /* =========================
     SUBMIT STATUS
  ========================= */
  const handleSubmit = async () => {

  if (saving) return;

  if (!form.taskId) {
  toast.error("Please select a task");
  return;
}

if (!form.description.trim()) {
  toast.error("Please enter work description");
  return;
}

if (!form.workHours || Number(form.workHours) <= 0) {
  toast.error("Please enter work hours");
  return;
}
  setSaving(true);

  try {

    const selectedTask = tasks.find(
      (t) => String(t.id) === String(form.taskId)
    );

    const autoStatus =
      selectedTask?.status?.toLowerCase() === "completed"
        ? "completed"
        : "in-progress";

    const formData = new FormData();

    formData.append("task_id", form.taskId);
    formData.append("work_description", form.description);
    formData.append("work_hours", form.workHours);
    formData.append("status_date", today);
    formData.append("status", autoStatus);

    if (form.attachment) {
      formData.append("attachment", form.attachment);
    }

    await AUTH_API.post("/daily-status", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    await AUTH_API.put(`/tasks/status/${form.taskId}`, {
      status: autoStatus,
    });

    alert("✅ Daily Status Saved!");
    if (fileInputRef.current) {
  fileInputRef.current.value = "";
}
    // Clear Form
    setForm({
      taskId: "",
      description: "",
      workHours: "",
      status: "",
      attachment: null,
    });

  } catch (err) {
    console.error(err);
    alert("❌ Failed to save daily status");
  } finally {
    setSaving(false);
  }
};

return (
  <div className="jira-page">
    <div className="jira-container">

      {/* LEFT SIDE */}
      <div className="jira-main">

        <div className="jira-header">
          <h1>Daily Work Log</h1>
          <p>Update progress for your assigned task</p>
        </div>

        <div className="jira-form-card">

          <div className="form-group">
            <label>Assigned Task</label>

            <select
              value={form.taskId}
              disabled={loadingTasks}
              onChange={(e) =>
                setForm({
                  ...form,
                  taskId: e.target.value,
                })
              }
            >
              <option value="">
                Select Task
              </option>

              {tasks.map((t) => (
                <option
                  key={t.id}
                  value={t.id}
                >
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Work Description</label>

            <textarea
              rows="8"
              placeholder="Describe work completed today..."
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
            />
          </div>
          <div className="form-group">
  <label>Attachment (Optional)</label>

 <input
  ref={fileInputRef}
  type="file"
  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.xls,.xlsx"
  onChange={(e) =>
    setForm({
      ...form,
      attachment: e.target.files[0],
    })
  }
/>

  {form.attachment && (
  <div className="selected-file">
    📎 {form.attachment.name}
  </div>
)}
</div>
          <div className="form-row">

            <div className="form-group">
              <label>
  Hours Worked <span style={{ color: "red" }}>(Required)</span>
</label>
<input
  type="number"
  placeholder="Required"
  min="0"
  value={form.workHours}
  className={!form.workHours ? "input-error" : ""}
  onChange={(e) =>
    setForm({
      ...form,
      workHours: e.target.value,
    })
  }
/>
            </div>

            <div className="form-group">
              <label>Date</label>

              <input
                type="date"
                value={today}
                disabled
              />
            </div>

          </div>

          <div className="jira-actions">
            <button
              className="employee-cancel-btn"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>

            <button
  className="employee-save-btn"
  onClick={handleSubmit}
  disabled={saving}
>
  {saving ? "Saving..." : "Save Status"}
</button>
          </div>

        </div>
      </div>

      {/* RIGHT SIDEBAR */}

      <div className="jira-sidebar">

        <div className="sidebar-card">

          <h3>Task Details</h3>

          {form.taskId ? (
            <>
              <p>
                <strong>Task:</strong>{" "}
                {
                  tasks.find(
                    (t) =>
                      String(t.id) ===
                      String(form.taskId)
                  )?.title
                }
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {
                  tasks.find(
                    (t) =>
                      String(t.id) ===
                      String(form.taskId)
                  )?.status
                }
              </p>

              <p>
                <strong>Project:</strong>{" "}
                {
                  tasks.find(
                    (t) =>
                      String(t.id) ===
                      String(form.taskId)
                  )?.projectName
                }
              </p>
            </>
          ) : (
            <p>
              Select a task to see details
            </p>
          )}
        </div>

        <div className="sidebar-card">
          <h3>Tips</h3>

          <ul>
            <li>
              Mention completed work
            </li>
            <li>
              Add blockers if any
            </li>
            <li>
              Log accurate hours
            </li>
          </ul>
        </div>

      </div>

    </div>
    <ToastContainer />
  </div>
);
}

export default AddDailyStatus;
