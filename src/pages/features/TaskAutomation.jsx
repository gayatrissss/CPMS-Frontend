// src/pages/TaskAutomation.jsx
import React from "react";
import Navbar from "../../components/Navbar";
import { useTheme } from "../../context/ThemeContext";
import "../../styles/taskPages.css";

function TaskAutomation() {
  const { darkMode } = useTheme();

  return (
    <>
      <Navbar />
      <div className={`task-page ${darkMode ? "dark" : "light"}`}>
        <h1 className="task-title">Task Automation</h1>

        <p className="task-description">
          Automate repetitive tasks and save hours of work. Set rules, triggers,
          and notifications for maximum efficiency.
        </p>

        <div className="task-grid">
          {[
            {
              title: "Auto-Assign Tasks",
              desc: "Automatically assign tasks based on workflow rules.",
            },
            {
              title: "Reminders & Alerts",
              desc: "Receive automated notifications to keep everyone on track.",
            },
            {
              title: "Workflow Rules",
              desc: "Create custom workflows to reduce manual effort.",
            },
          ].map((card, index) => (
            <div key={index} className="task-card">
              <h2>{card.title}</h2>
              <p>{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default TaskAutomation;