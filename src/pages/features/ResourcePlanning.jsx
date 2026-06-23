// src/pages/ResourcePlanning.jsx
import React from "react";
import Navbar from "../../components/Navbar";
import { useTheme } from "../../context/ThemeContext";
import "../../styles/taskPages.css";

function ResourcePlanning() {
  const { darkMode } = useTheme();

  return (
    <>
      <Navbar />
      <div className={`task-page resource ${darkMode ? "dark" : "light"}`}>
        <h1 className="task-title">Resource Planning</h1>

        <p className="task-description">
          Plan, allocate, and manage resources effectively. Avoid overloading
          teams and keep projects on track.
        </p>

        <div className="task-grid">
          {[
            {
              title: "Allocate Resources",
              desc: "Assign team members to tasks wisely.",
            },
            {
              title: "Availability Tracking",
              desc: "Monitor resource utilization in real-time.",
            },
            {
              title: "Optimize Workload",
              desc: "Balance workload to prevent burnout.",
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

export default ResourcePlanning;