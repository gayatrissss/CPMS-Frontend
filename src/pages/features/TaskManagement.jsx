import React from "react";
import Navbar from "../../components/Navbar";
import { useTheme } from "../../context/ThemeContext";
import "../../styles/taskPages.css";

function TaskManagement() {
  const { darkMode } = useTheme();

  return (
    <>
      <Navbar />
      <div className={`task-page ${darkMode ? "dark" : "light"}`}>
        <h1 className="task-title">Task Management</h1>

        <p className="task-description">
          Organize, track, and manage all your tasks efficiently with our
          smart Task Management tools. Drag, drop, and prioritize with ease!
        </p>

        <div className="task-grid">
          {[
            {
              title: "Create Tasks",
              desc: "Add and organize your tasks with ease, set deadlines and priorities.",
            },
            {
              title: "Track Progress",
              desc: "Monitor your tasks in real-time with beautiful visual indicators.",
            },
            {
              title: "Team Collaboration",
              desc: "Assign tasks, leave comments, and collaborate with your team.",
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

export default TaskManagement;