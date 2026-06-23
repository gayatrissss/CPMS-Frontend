// src/pages/ChartsReports.jsx
import React from "react";
import Navbar from "../../components/Navbar";
import { useTheme } from "../../context/ThemeContext";
import "../../styles/taskPages.css";

function ChartsReports() {
  const { darkMode } = useTheme();

  return (
    <>
      <Navbar />
      <div className={`task-page charts ${darkMode ? "dark" : "light"}`}>
        <h1 className="task-title">Charts & Reports</h1>

        <p className="task-description">
          Visualize your project progress with interactive charts and detailed
          reports. Make data-driven decisions for better efficiency.
        </p>

        <div className="task-grid">
          {[
            {
              title: "Interactive Charts",
              desc: "View real-time progress visually.",
            },
           {
              title: "Attendance Tracking",
              desc: "Monitor team attendance and presence efficiently.",
            },
            {
              title: "Team Analytics",
              desc: "Analyze team performance and productivity.",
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

export default ChartsReports;