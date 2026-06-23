import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./styles/theme.css";
import "./styles.css";
import "./styles/common.css";
import "./styles/light.css";
import "./styles/dark.css";
import "./styles/transitions.css";
import "./index.css";  // <-- THIS LINE is require

/* ✅ DEFAULT PROJECT DATA (ADMIN CREATES) */
const DEFAULT_PROJECTS = [
  {
    id: 1,
    name: "HR Management System",
    department: "HR",
    startDate: "2024-01-01",
    endDate: "2024-06-30",
    status: "Active",
  },
  {
    id: 2,
    name: "E-Commerce App",
    department: "Software",
    startDate: "2024-02-15",
    endDate: "2024-09-15",
    status: "Completed",
  },
];

/* ✅ DEFAULT TASK DATA */
const DEFAULT_TASKS = [
  { id: 101, title: "Design Login UI", project: "HR Management System", department: "HR", employee: "Anita", status: "Completed", progress: 100, approved: true, dueDate: "2024-05-01" },
  { id: 102, title: "Setup Database", project: "HR Management System", department: "HR", employee: "Anita", status: "In Progress", progress: 60, approved: false, dueDate: "2024-06-15" },
  { id: 103, title: "API Integration", project: "E-Commerce App", department: "Software", employee: "Rahul", status: "Pending", progress: 0, approved: false, dueDate: "2024-08-20" },
  { id: 104, title: "Bug Fixing", project: "Attendance Tracker", department: "Testing", employee: "Vikram", status: "In Progress", progress: 40, approved: false, dueDate: "2024-07-10" },
];

/* ✅ DEFAULT ATTENDANCE DATA */
const DEFAULT_ATTENDANCE = [
  { employeeId: 1, status: "Present", date: new Date().toISOString().split("T")[0] },
  { employeeId: 2, status: "Present", date: new Date().toISOString().split("T")[0] },
  { employeeId: 3, status: "Absent", date: new Date().toISOString().split("T")[0] },
];

/* ===========================
   LOCAL STORAGE INITIALIZER
=========================== */

if (!localStorage.getItem("adminProjects")) {
  localStorage.setItem("adminProjects", JSON.stringify(DEFAULT_PROJECTS));
}

if (!localStorage.getItem("adminTasks")) {
  localStorage.setItem("adminTasks", JSON.stringify(DEFAULT_TASKS));
}

if (!localStorage.getItem("attendance")) {
  localStorage.setItem("attendance", JSON.stringify(DEFAULT_ATTENDANCE));
}

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <ThemeProvider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ThemeProvider>
);