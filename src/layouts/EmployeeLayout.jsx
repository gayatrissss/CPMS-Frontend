import { useEffect, useState } from "react";
import Employeesidebar from "../components/EmployeeSidebar";
import "../styles/employeeLayout.css";
import { Navigate, useNavigate } from "react-router-dom";
import { FaKey } from "react-icons/fa";
import { AUTH_API } from "../utils/api";

function EmployeeLayout({ children }) {
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  const navigate = useNavigate();

  const [employee, setEmployee] = useState({
    name: "",
    department_name: "",
    avatar: null,
  });

  const [search, setSearch] = useState("");
  const [showProfile, setShowProfile] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [taskHistory, setTaskHistory] = useState([]);
  const [team, setTeam] = useState([]);

  const SERVER_URL =
    AUTH_API.defaults.baseURL.replace("/api", "");

 

  // ================= FETCH USER =================
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } =
          await AUTH_API.get("/auth/users/me");

        setEmployee(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUser();
  }, []);

  // ================= FETCH TASKS =================
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } =
          await AUTH_API.get("/tasks/my");

        setTasks(data);
      } catch {}
    };

    fetchTasks();
  }, []);

  // ================= FETCH HISTORY =================
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } =
          await AUTH_API.get("/tasks/my/history");

        setTaskHistory(data);
      } catch {}
    };

    fetchHistory();
  }, []);

  // ================= FETCH TEAM =================
  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const { data: resData } =
          await AUTH_API.get("/auth/my-team");

        const rows = resData.data || resData;

        const grouped = {};

        rows.forEach((row) => {
          if (!grouped[row.id]) {
            grouped[row.id] = {
              ...row,
              projects: [row.project_title],
            };
          } else {
            grouped[row.id].projects.push(
              row.project_title
            );
          }
        });

        setTeam(Object.values(grouped));
      } catch {}
    };

    fetchTeam();
  }, []);

  // ================= SEARCH =================
  const allTasks = [...tasks, ...taskHistory];

  const filteredTasks = allTasks.filter((t) =>
    `${t.title} ${t.project_name || ""} ${t.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredTeam = team.filter((m) =>
    `${m.name} ${m.email} ${m.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );
 // ================= AUTH CHECK =================
  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role !== "employee") {
    return <Navigate to="/login" />;
  }
  return (
    <div className="employee-layout">

      {/* SIDEBAR */}
      <Employeesidebar />

      {/* MAIN */}
      <div className="employee-main">

        {/* TOPBAR */}
        <div className="employee-topbar">

          {/* SEARCH */}
          <div className="employee-search-wrapper">

            <input
              type="text"
              placeholder="Search tasks or team..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            {search &&
              (filteredTasks.length > 0 ||
                filteredTeam.length > 0) && (
                <div className="employee-search-dropdown">

                  {filteredTasks.length > 0 && (
                    <>
                      <h4>Tasks</h4>

                      {filteredTasks.map((t) => (
                        <div
                          key={t.id}
                          className="employee-search-item"
                          onClick={() =>
                            t.status === "completed"
                              ? navigate(
                                  `/employee/task-history?search=${encodeURIComponent(
                                    t.title
                                  )}`
                                )
                              : navigate(
                                  `/employee/tasks?search=${encodeURIComponent(
                                    t.title
                                  )}`
                                )
                          }
                        >
                          {t.title}
                        </div>
                      ))}
                    </>
                  )}

                  {filteredTeam.length > 0 && (
                    <>
                      <h4>Team</h4>

                      {filteredTeam.map((m) => (
                        <div
                          key={m.id}
                          className="employee-search-item"
                          onClick={() =>
                            navigate(
                              `/employee/team?search=${encodeURIComponent(
                                m.name
                              )}`
                            )
                          }
                        >
                          {m.name}
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
          </div>

          {/* RIGHT */}
          <div className="top-actions">

            <span>
              {employee.name} (
              {employee.department_name})
            </span>

            <div
              className="profile-icon"
              onClick={() =>
                setShowProfile(!showProfile)
              }
            >
              {employee.avatar ? (
                <img
                  src={`${SERVER_URL}${employee.avatar}`}
                  alt="profile"
                  className="profile-avatar-img"
                />
              ) : (
                employee.name
                  ?.charAt(0)
                  ?.toUpperCase()
              )}
            </div>

            {showProfile && (
              <div className="profile-dropdown">

                <button
                  onClick={() =>
                    navigate(
                      "/employee/employee-profile"
                    )
                  }
                >
                  👤 My Profile
                </button>

                <button
                  onClick={() =>
                    navigate(
                      "/employee/change-password"
                    )
                  }
                >
                  <FaKey />
                  Change Password
                </button>
              </div>
            )}

            <button
              className="home-btn"
              onClick={() => navigate("/")}
            >
              Home
            </button>
          </div>
        </div>

        {/* PAGE CONTENT */}
        <div className="employee-content">
          {children}
        </div>

      </div>
    </div>
  );
}

export default EmployeeLayout;