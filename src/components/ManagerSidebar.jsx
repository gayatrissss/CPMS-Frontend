import { useState } from "react";
import { NavLink ,useNavigate} from "react-router-dom";
import "../styles/managerSidebar.css";

function ManagerSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const navigate = useNavigate();

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };
  const handleLogout = () => {
  localStorage.removeItem("authToken");
  

  navigate("/login"); // ✅ no refresh
};

  return (
    <div className={`manager-sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Toggle Button */}
      <button className="sidebar-toggle" onClick={toggleSidebar}>
        {collapsed ? "➡️" : "⬅️"}
      </button>

      {/* Title */}
      <h3 className="sidebar-title">{!collapsed && "Manager Panel"}</h3>

      {/* Dashboard */}
      <NavLink
        to="/manager-dashboard"
        className={({ isActive }) => (isActive ? "active" : "")}
      >
        📊 {!collapsed && <span>Dashboard</span>}
      </NavLink>

      {/* My Projects (NO dropdown, NO project names) */}
      <NavLink
        to="/manager/projects"
        className={({ isActive }) => (isActive ? "active" : "")}
      >
        📁 {!collapsed && <span>My Projects</span>}
      </NavLink>

      {/* Team Tasks */}
      <NavLink
        to="/manager/tasks"
        className={({ isActive }) => (isActive ? "active" : "")}
      >
        📝 {!collapsed && <span>Team Tasks</span>}
      </NavLink>

      {/* Analytics Dropdown (Productivity removed) */}
      <div
        className="sidebar-item"
        onClick={() => setShowAnalytics(!showAnalytics)}
      >
        📈 {!collapsed && <span>Analytics</span>}
      </div>

      {showAnalytics && !collapsed && (
        <div className="sidebar-dropdown">
          <NavLink
            to="/manager/workload"
            className="sidebar-dropdown-item"
          >
            Team Workload
          </NavLink>

          <NavLink
            to="/manager/reports"
            className="sidebar-dropdown-item"
          >
            Performance Charts
          </NavLink>

         <NavLink
  to="/manager/task-gantt"
  className={({ isActive }) => (isActive ? "active" : "")}
>
  🗂 {!collapsed && <span>Task Gantt</span>}
</NavLink>

        </div>
      )}

    

  

      {/* My Team */}
      <NavLink
        to="/manager/team"
        className={({ isActive }) => (isActive ? "active" : "")}
      >
        👥 {!collapsed && <span>My Team</span>}
      </NavLink>
     <NavLink
        to="/manager/task-calendar"
        className={({ isActive }) => (isActive ? "active" : "")}
      >
        📅 {!collapsed && <span>Task Calendar</span>}
      </NavLink>
  <div className="sidebar-footer">
  <button className="logout-btn" onClick={handleLogout}>
    🚪 {!collapsed && "Logout"}
  </button>
</div>
    </div>
    
  );
}

export default ManagerSidebar;