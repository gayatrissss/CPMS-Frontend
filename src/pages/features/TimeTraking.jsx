// src/pages/TimeTracking.jsx
import React from "react";
import Navbar from "../../components/Navbar";
import { useTheme } from "../../context/ThemeContext";
import "../../styles/taskPages.css";

function TimeTracking() {
  const { darkMode } = useTheme();

  return (
    <>
      <Navbar />
      <div className={`task-page time-tracking ${darkMode ? "dark" : "light"}`}>
        <h1 className="task-title">Time Tracking</h1>

        <p className="task-description">
          Keep track of every minute spent on tasks. Generate insightful reports,
          optimize productivity, and stay on top of deadlines.
        </p>

        <div className="task-grid">
          {[
          {
              title: "Project Timelines",
              desc: "Visualize project timelines and deadlines at a glance.",
            },
            {
              title: "Timesheets",
              desc: "Generate daily, weekly, and monthly timesheets.",
            },
            {
              title: "Insights & Reports",
              desc: "Analyze time data to improve efficiency.",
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

export default TimeTracking;