import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/employeeSidebar.css";

function EmployeeSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("loggedInUser");
    navigate("/login");
  };

  return (
    <aside
      className={`employee-sidebar ${
        collapsed ? "collapsed" : ""
      }`}
    >
      {/* Toggle */}
      <button
        className="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? "➡️" : "⬅️"}
      </button>

      {/* Header */}
      <div className="sidebar-header">
        {!collapsed && (
          <h3 className="sidebar-title">
            Employee Panel
          </h3>
        )}
      </div>

      {/* Scrollable Menu */}
      <div className="sidebar-menu">

        {/* Dashboard */}
        <NavLink
          to="/employee-dashboard"
          className={({ isActive }) =>
            isActive ? "active" : ""
          }
        >
          <span className="icon">📊</span>

          {!collapsed && (
            <span className="menu-text">
              Dashboard
            </span>
          )}
        </NavLink>

        {/* Tasks */}
        <NavLink
          to="/employee/tasks"
          className={({ isActive }) =>
            isActive ? "active" : ""
          }
        >
          <span className="icon">📝</span>

          {!collapsed && (
            <span className="menu-text">
              My Tasks
            </span>
          )}
        </NavLink>

        {/* Daily Status */}
        <div className="sidebar-dropdown">

          <button
            className="dropdown-btn"
            onClick={() =>
              setDailyOpen(!dailyOpen)
            }
          >
            <div className="dropdown-left">
              <span className="icon">🗓️</span>

              {!collapsed && (
                <span className="menu-text">
                  Daily Status
                </span>
              )}
            </div>

            {!collapsed && (
              <span className="dropdown-arrow">
                {dailyOpen ? "▲" : "▼"}
              </span>
            )}
          </button>

          {!collapsed && dailyOpen && (
            <div className="submenu">

              <NavLink
                to="/employee/daily-status/add"
                className={({ isActive }) =>
                  isActive ? "active" : ""
                }
              >
                ➕ Add Status
              </NavLink>

              <NavLink
                to="/employee/daily-status"
                className={({ isActive }) =>
                  isActive ? "active" : ""
                }
              >
                👁 View Status
              </NavLink>

            </div>
          )}
        </div>

        {/* Team */}
        <NavLink
          to="/employee/team"
          className={({ isActive }) =>
            isActive ? "active" : ""
          }
        >
          <span className="icon">👥</span>

          {!collapsed && (
            <span className="menu-text">
              My Team
            </span>
          )}
        </NavLink>

        {/* Calendar */}
        <NavLink
          to="/employee/task-calendar"
          className={({ isActive }) =>
            isActive ? "active" : ""
          }
        >
          <span className="icon">📅</span>

          {!collapsed && (
            <span className="menu-text">
              Task Calendar
            </span>
          )}
        </NavLink>

      </div>

      {/* Fixed Footer */}
      <div className="sidebar-footer">
        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          <span>🚪</span>

          {!collapsed && (
            <span className="logout-text">
              Logout
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}

export default EmployeeSidebar;