import { useEffect, useRef, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Gantt from "frappe-gantt";
import { AUTH_API } from "../../utils/api";
import "./gantt.css";

export default function TaskGanttChart() {
  const ganttRef = useRef(null);
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);

  /* =========================
     FETCH TASKS
  ========================= */
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    if (!user?.department_id) return;

    const fetchTasks = async () => {
      try {
        const res = await AUTH_API.get(`/tasks/department/${user.department_id}`);
        setTasks(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to load tasks:", err);
      }
    };

    fetchTasks();
  }, []);

  /* =========================
     🧮 AUTO PROGRESS CALCULATION
  ========================= */
  const calculateProgress = (start, end, status, dbProgress) => {
    if (status === "completed") return 100;
    if (status === "todo") return 0;

    if (dbProgress !== undefined && dbProgress !== null) {
  return Number(dbProgress);
}

    const startDate = new Date(start);
    const endDate = new Date(end);
    const today = new Date();

    if (today <= startDate) return 0;
    if (today >= endDate) return 100;

    const total = endDate - startDate;
    const done = today - startDate;

    return Math.round((done / total) * 100);
  };
const parseDate = (date) => {
  if (!date) return null;

  const d = new Date(date);

  if (isNaN(d.getTime())) return null; // ❗ invalid date check

  return d.toISOString().split("T")[0];
};
  /* =========================
     MAP TASKS
  ========================= */
  const ganttTasks = useMemo(() => {
  return (tasks || [])
    .map((t) => {
      const startDate = parseDate(t.created_at);

      // ❌ agar start nahi hai → skip
      if (!startDate) {
        console.warn("Skipping task (no start date):", t);
        return null;
      }

      let endDate;

      if (t.status === "completed" && t.completed_at) {
        endDate = parseDate(t.completed_at);
      } else {
        endDate = parseDate(t.due_date);
      }

      if (!endDate) endDate = startDate;

      let custom_class = t.status?.toLowerCase() || "todo";

      const today = new Date().setHours(0, 0, 0, 0);
      const end = new Date(endDate).setHours(0, 0, 0, 0);

      if (today > end && t.status !== "completed") {
        custom_class = "overdue";
      }

      return {
        id: String(t.id),
        name: t.title || "Untitled Task",
        start: startDate,
        end: endDate,
        progress: calculateProgress(
          startDate,
          endDate,
          t.status?.toLowerCase() || "todo",
          t.progress
        ),
        custom_class,
      };
    })
    .filter(Boolean); // ✅ remove null
}, [tasks]);
  /* =========================
     INIT GANTT
  ========================= */
  useEffect(() => {
    if (!ganttRef.current) return;

    ganttRef.current.innerHTML = "";

    if (ganttTasks.length === 0) {
      ganttRef.current.innerHTML =
        `<div class="no-projects">No tasks found</div>`;
      return;
    }

    new Gantt(ganttRef.current, ganttTasks, {
      view_mode: "Month",
      bar_height: 34,
      padding: 40,

      custom_popup_html: (task) => {
        return `
          <div class="gantt-popup">
            <strong>${task.name}</strong><br/>
            Start: ${task.start}<br/>
            End: ${task.end}<br/>
            Progress: ${task.progress}%
          </div>
        `;
      },

      on_click: (task) => navigate(`/tasks/${task.id}`),
    });

    /* STATUS COLORS */
    setTimeout(() => {
      ganttRef.current
        ?.querySelectorAll(".bar-wrapper")
        ?.forEach((bar, i) => {
          bar.classList.add(ganttTasks[i].custom_class);
        });
    }, 50);

  }, [ganttTasks, navigate]);

  return (
    <div className="gantt-page">
      <h2>Team Tasks Gantt Chart</h2>

      <div className="legend">
        <span className="todo">To Do</span>
        <span className="in-progress">In Progress</span>
        <span className="completed">Completed</span>
      </div>

      <div className="gantt-wrapper">
        <div ref={ganttRef} />
      </div>
    </div>
  );
}