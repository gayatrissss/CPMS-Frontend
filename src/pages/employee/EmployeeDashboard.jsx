import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTasks,
  FaUsers,
  FaClipboardList,
  FaHistory,
  FaEye,
  FaPlus,
} from "react-icons/fa";
import { AUTH_API } from "../../utils/api";
import "../../styles/employeeDashboard.css";

function EmployeeDashboard() {
  const navigate = useNavigate();

  const [employee, setEmployee] = useState({
    name: "",
    department_name: "",
    email: "",
    id: null,
  });

  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    totalStatuses: 0,
  });

  const [activeCard, setActiveCard] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotification, setShowNotification] = useState(false);
  useEffect(() => {

  loadDashboard();
  fetchUnreadNotifications();

  const interval = setInterval(() => {
    fetchUnreadNotifications();
  }, 5000);

  return () => clearInterval(interval);

}, []);

const loadDashboard = async () => {
  try {
    const { data: userData } =
      await AUTH_API.get("/auth/users/me");

    setEmployee(userData);

    const { data: statsData } =
      await AUTH_API.get("/dashboard/employee");

    setStats({
      totalTasks: statsData.totalTasks,
      completedTasks: statsData.completedTasks,
      pendingTasks: statsData.pendingTasks,
      totalStatuses: statsData.totalStatuses,
    });

  } catch (err) {
    console.error(err);
  }
};
const fetchUnreadNotifications = async () => {
  try {

    const countRes =
      await AUTH_API.get("/tasks/notifications/unread");

    setUnreadCount(
      countRes.data.unreadCount || 0
    );

    const listRes =
      await AUTH_API.get("/tasks/notifications/list");

    setNotifications(listRes.data);

  } catch (err) {
    console.error(err);
  }
};

  return (
    <div className="employee-dashboard">

      <div className="employee-hero">

  <div>
    <h1>Welcome Back 👋</h1>
    <h2>{employee.name}</h2>
    <p>{employee.department_name}</p>
  </div>

  <div className="hero-right">

  <div
    className="notification-wrapper"
    onMouseEnter={() =>
      setShowNotification(true)
    }
    onMouseLeave={() =>
      setShowNotification(false)
    }
  >

    <div
      className="notification-icon"
      onClick={() =>
        setShowNotification(!showNotification)
      }
    >
      🔔

      {unreadCount > 0 && (
        <span className="notification-badge">
          {unreadCount}
        </span>
      )}
    </div>

    {showNotification && (

      <div className="notification-dropdown">

        {notifications.length === 0 ? (

          <div className="notification-empty">
            No unread messages
          </div>

        ) : (

          notifications.map((item) => (

            <div
              key={item.id}
              className="notification-item"
              onClick={() =>
                navigate(
                  `/tasks/${item.task_id}/discussion`
                )
              }
            >

              <strong>{item.name}</strong>

              <p>
                {item.comment.length > 45
                  ? item.comment.substring(0, 45) + "..."
                  : item.comment}
              </p>

              <small>{item.task_title}</small>

            </div>

          ))

        )}

      </div>

    )}

  </div>

  <div className="employee-avatar">
    {employee.name?.charAt(0)}
  </div>

</div>

</div>

      {/* STATS */}
      <div className="employee-stats">

        <div className="stat-card">
          <span>Total Tasks</span>
          <h2>{stats.totalTasks}</h2>
        </div>

        <div className="stat-card completed">
          <span>Completed</span>
          <h2>{stats.completedTasks}</h2>
        </div>

        <div className="stat-card pending">
          <span>Pending</span>
          <h2>{stats.pendingTasks}</h2>
        </div>

        <div className="stat-card status">
          <span>Status Updates</span>
          <h2>{stats.totalStatuses}</h2>
        </div>

      </div>

      {/* ACTION CARDS */}
      <div className="employee-cards">

        <div
          className={`employee-card ${
            activeCard === "tasks" ? "active-card" : ""
          }`}
          onClick={() => setActiveCard("tasks")}
        >
          <FaTasks className="card-icon" />
          <h3>My Tasks</h3>
          <p>View and update assigned tasks</p>

          <button
            className="card-btn"
            onClick={() => navigate("/employee/tasks")}
          >
            <FaEye /> View Tasks
          </button>
        </div>

        <div
          className={`employee-card ${
            activeCard === "team" ? "active-card" : ""
          }`}
          onClick={() => setActiveCard("team")}
        >
          <FaUsers className="card-icon" />
          <h3>My Team</h3>
          <p>View project team members</p>

          <button
            className="card-btn"
            onClick={() => navigate("/employee/team")}
          >
            <FaEye /> View Team
          </button>
        </div>

        <div
          className={`employee-card ${
            activeCard === "daily" ? "active-card" : ""
          }`}
          onClick={() => setActiveCard("daily")}
        >
          <FaClipboardList className="card-icon" />
          <h3>Daily Status</h3>
          <p>Add and manage daily updates</p>

          <div className="card-actions">
            <button
              className="card-btn"
              onClick={() =>
                navigate("/employee/daily-status/add")
              }
            >
              <FaPlus /> Add
            </button>

            <button
              className="card-btn secondary"
              onClick={() =>
                navigate("/employee/daily-status")
              }
            >
              <FaEye /> View
            </button>
          </div>
        </div>

        <div
          className={`employee-card ${
            activeCard === "history" ? "active-card" : ""
          }`}
          onClick={() => setActiveCard("history")}
        >
          <FaHistory className="card-icon" />
          <h3>Task History</h3>
          <p>Review completed tasks</p>

          <button
            className="card-btn"
            onClick={() =>
              navigate("/employee/task-history")
            }
          >
            <FaEye /> View History
          </button>
        </div>

      </div>

      {/* QUICK INFO */}
      <div className="employee-info-card">
        <h3>Employee Information</h3>

        <div className="info-grid">
          <div>
            <span>Name</span>
            <strong>{employee.name}</strong>
          </div>

          <div>
            <span>Email</span>
            <strong>{employee.email}</strong>
          </div>

          <div>
            <span>Department</span>
            <strong>{employee.department_name}</strong>
          </div>

          <div>
            <span>Employee ID</span>
            <strong>{employee.id}</strong>
          </div>
        </div>
      </div>

    </div>
  );
}

export default EmployeeDashboard;