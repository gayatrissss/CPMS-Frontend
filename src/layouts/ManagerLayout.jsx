import { useState, cloneElement, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ManagerSidebar from "../components/ManagerSidebar";
import { AUTH_API } from "../utils/api";
import "../styles/managerLayout.css";

function ManagerLayout({ children }) {
  const navigate = useNavigate();

  const [selectedView, setSelectedView] = useState("dashboard");

  const [manager, setManager] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);

  const [search, setSearch] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await AUTH_API.get("/manager/dashboard");

        const data = res.data;

        setManager(data.manager);
        setEmployees(data.employees || []);
        setProjects(data.projects || []);
      } catch (err) {
        console.error(err);
      }
    };

    loadDashboard();
  }, []);

  /* ================= SEARCH ================= */

  const filteredEmployees = employees.filter((e) =>
    `${e.name} ${e.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredProjects = projects.filter((p) =>
    `${p.title} ${p.status || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const cardSearch = [
    {
      label: "Project Tasks",
      type: "Card",
      action: () => navigate("/manager/projects"),
    },
    {
      label: "Employee Workload",
      type: "Card",
      action: () => navigate("/manager/workload"),
    },
    {
      label: "Daily Status",
      type: "Card",
      action: () => navigate("/manager/daily-status"),
    },
  ];

  const employeeResults = filteredEmployees.map((e) => ({
    label: e.name,
    sub: e.email,
    type: "Employee",
    action: () => navigate("/manager/employees"),
  }));

  const projectResults = filteredProjects.map((p) => ({
    label: p.title,
    sub: p.status,
    type: "Project",
    action: () => navigate("/manager/projects"),
  }));

  const searchResults =
    search.trim().length === 0
      ? []
      : [...cardSearch, ...employeeResults, ...projectResults].filter(
          (item) =>
            item.label.toLowerCase().includes(search.toLowerCase())
        );

  return (
    <div className="manager-layout">
      {/* ================= SIDEBAR ================= */}
      <ManagerSidebar
        setSelectedView={setSelectedView}
        selectedView={selectedView}
      />

      {/* ================= MAIN CONTENT ================= */}
      <div className="manager-content">

        {/* ================= TOPBAR ================= */}
        <div className="manager-topbar">

          <div className="manager-search-wrapper">
            <input
              type="text"
              placeholder="Search employees, projects..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowDropdown(true);
              }}
              onBlur={() =>
                setTimeout(() => setShowDropdown(false), 200)
              }
            />

            {showDropdown && searchResults.length > 0 && (
              <div className="search-dropdown">
                {searchResults.map((item, i) => (
                  <div
                    key={i}
                    className="search-item"
                    onClick={item.action}
                  >
                    <div>
                      <strong>{item.label}</strong>

                      {item.sub && (
                        <div className="search-sub">
                          {item.sub}
                        </div>
                      )}
                    </div>

                    <span className="search-type">
                      {item.type}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="manager-top-actions">

            <span className="manager-name">
              {manager?.name} ({manager?.department_name})
            </span>

            <div className="profile-wrapper">
              <div
                className="profile-icon"
                onClick={() =>
                  setShowProfile(!showProfile)
                }
              >
                {manager?.avatar ? (
                  <img
                    src={manager.avatar}
                    alt="profile"
                    className="profile-avatar-img"
                  />
                ) : (
                  manager?.name?.charAt(0)?.toUpperCase()
                )}
              </div>

              {showProfile && (
                <div className="profile-dropdown">
                  <button
                    onClick={() =>
                      navigate("/manager/manager-profile")
                    }
                  >
                    👤 My Profile
                  </button>

                  <button
                    onClick={() =>
                      navigate("/manager/change-password")
                    }
                  >
                    🔑 Change Password
                  </button>
                </div>
              )}
            </div>

            <button
              className="home-btn"
              onClick={() => navigate("/")}
            >
              Home
            </button>

          </div>
        </div>

        {/* PAGE CONTENT */}
        {cloneElement(children, { selectedView })}
      </div>
    </div>
  );
}

export default ManagerLayout;