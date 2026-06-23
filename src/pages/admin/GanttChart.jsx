import { useEffect, useRef, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Gantt from "frappe-gantt";
import { API } from "../../utils/api";
import "./gantt.css";

export default function GanttChart() {
  const ganttRef = useRef(null);
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState("All");

  /* =========================
     LOAD DATA
  ========================= */
  useEffect(() => {
    API.get("projects/gantt-projects")
      .then(res => {
        console.log("GANTT PROJECTS:", res.data);
        setProjects(res.data);
      })
      .catch(err => console.error("GANTT PROJECT ERROR:", err));

    API.get("projects/project-departments")
      .then(res => setDepartments(["All", ...res.data]))
      .catch(err => console.error("DEPARTMENT ERROR:", err));
  }, []);

  /* =========================
     FILTER PROJECTS
  ========================= */
  const filteredProjects = useMemo(() => {
    if (!Array.isArray(projects)) return [];
    if (selectedDept === "All") return projects;
    return projects.filter(p => p.department === selectedDept);
  }, [projects, selectedDept]);

  /* =========================
     🧮 AUTO CALCULATE PROGRESS (TIME BASED)
  ========================= */
  const calculateProgress = (start, end, status) => {
    if (status === "Completed") return 100;
    if (status === "On_hold") return 0;

    const startDate = new Date(start);
    const endDate = new Date(end);
    const today = new Date();

    if (today <= startDate) return 0;
    if (today >= endDate) return 100;

    const totalDuration = endDate - startDate;
    const elapsed = today - startDate;

    return Math.round((elapsed / totalDuration) * 100);
  };

  /* =========================
     MAP → GANTT TASKS
  ========================= */
  const tasks = useMemo(() => {
    return filteredProjects.map(p => ({
      id: String(p.id),
      name: p.name,
      start: p.startDate,
      end: p.endDate,
      progress: calculateProgress(p.startDate, p.endDate, p.status),
      custom_class: p.status.toLowerCase()
    }));
  }, [filteredProjects]);

  /* =========================
     INIT GANTT
  ========================= */
  useEffect(() => {
    if (!ganttRef.current) return;

    ganttRef.current.innerHTML = "";

    if (tasks.length === 0) {
      ganttRef.current.innerHTML =
        `<div class="no-projects">No projects found</div>`;
      return;
    }

   new Gantt(ganttRef.current, tasks, {
  view_mode: "Month",
  bar_height: 34,
  padding: 40,

  on_click: task => navigate(`/projects/${task.id}`),
});

    setTimeout(() => {
      ganttRef.current
        ?.querySelectorAll(".bar-wrapper")
        ?.forEach((bar, i) => {
          bar.classList.add(tasks[i].custom_class);
        });
    }, 50);
  }, [tasks, navigate]);

  return (
    <div className="gantt-page">
      <h2>Project Gantt Chart</h2>

      <div className="gantt-filters">
        <label>Department:</label>
        <select
          value={selectedDept}
          onChange={e => setSelectedDept(e.target.value)}
        >
          {departments.map(dep => (
            <option key={dep} value={dep}>{dep}</option>
          ))}
        </select>
      </div>

      <div className="legend">
        <span className="active">Active</span>
        <span className="completed">Completed</span>
        <span className="on-hold">On_hold</span>
      </div>

      <div className="gantt-wrapper">
        <div ref={ganttRef} />
      </div>
    </div>
  );
}