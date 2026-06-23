import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

function ManagerApprovals() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState([]);

  useEffect(() => {
    const manager = JSON.parse(localStorage.getItem("loggedInUser"));
    const allTasks = JSON.parse(localStorage.getItem("adminTasks")) || [];

    const deptTasks = allTasks.filter(
      t => String(t.department || "").toLowerCase() === String(manager?.department || "").toLowerCase()
    );

    const pending = deptTasks.filter(t => !t.approved).length;
    const approved = deptTasks.filter(t => t.approved).length;

    setStats([
      { name: "Pending Approval", value: pending },
      { name: "Approved", value: approved }
    ]);

    setTasks(deptTasks.filter(t => !t.approved));
  }, []);

  const COLORS = ["#f44336", "#4caf50"];

  const approve = id => {
    const allTasks = JSON.parse(localStorage.getItem("adminTasks")) || [];

    const updated = allTasks.map(t =>
      t.id === id ? { ...t, approved: true } : t
    );

    localStorage.setItem("adminTasks", JSON.stringify(updated));
    
    // Update local state
    const manager = JSON.parse(localStorage.getItem("loggedInUser"));
    const deptTasks = updated.filter(t => t.department === manager.department);
    const pending = deptTasks.filter(t => !t.approved).length;
    const approved = deptTasks.filter(t => t.approved).length;

    setStats([
      { name: "Pending Approval", value: pending },
      { name: "Approved", value: approved }
    ]);
    setTasks(deptTasks.filter(t => !t.approved));
  };

  return (
    <div className="manager-page">
      <h2>Task Approvals</h2>

      {/* CHART SECTION */}
      <div className="chart-container" style={{ marginBottom: "30px", background: "#fff", padding: "20px", borderRadius: "8px" }}>
        <h3>Approval Status Overview</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={stats}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
              label
            >
              {stats.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="approval-list">
        <h3>Pending Approvals ({tasks.length})</h3>
        {tasks.length === 0 ? (
          <p>No pending approvals</p>
        ) : (
          tasks.map(t => (
            <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px", borderBottom: "1px solid #eee" }}>
              <span>{t.title} (Project: {t.project})</span>
              <button 
                onClick={() => approve(t.id)}
                style={{ background: "#4caf50", color: "white", border: "none", padding: "5px 15px", borderRadius: "4px", cursor: "pointer" }}
              >
                Approve
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ManagerApprovals;
