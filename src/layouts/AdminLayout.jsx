import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AdminSidebar from "../components/AdminSidebar";

import { API } from "../utils/api";

import "../styles/adminLayout.css";
import "../styles/adminDashboard.css";

function AdminLayout({ children }) {

  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [searchData, setSearchData] = useState([]);

  // ================= FETCH SEARCH DATA =================
  useEffect(() => {

    // ---------- FETCH DEPARTMENTS ----------
    const fetchDepartments = async () => {
      try {
        const { data } =
          await API.get("/departments");

        return data;

      } catch (err) {

        console.error(err);
        return [];
      }
    };

    // ---------- FETCH USERS ----------
    const fetchUsersByRole = async (role) => {

      try {

        const { data } =
          await API.get("/auth/users");

        return data.filter(
          (u) => u.role === role
        );

      } catch (err) {

        console.error(err);
        return [];
      }
    };

    // ---------- FETCH PROJECTS ----------
    const fetchProjects = async () => {

      try {

        const { data } =
          await API.get("/projects");

        return data;

      } catch (err) {

        console.error(err);
        return [];
      }
    };

    // ---------- LOAD SEARCH ----------
    const loadSearchData = async () => {

      const [
        depts,
        employees,
        managers,
        projects,
      ] = await Promise.all([
        fetchDepartments(),
        fetchUsersByRole("employee"),
        fetchUsersByRole("manager"),
        fetchProjects(),
      ]);

      const departmentResults =
        depts.map((d) => ({
          type: "Department",
          label: d.name,
          route: `/admin/departments?search=${encodeURIComponent(
            d.name
          )}`,
        }));

      const employeeResults =
        employees.map((e) => ({
          type: "Employee",
          label: e.name,
          route: `/admin/employees?search=${encodeURIComponent(
            e.name
          )}`,
        }));

      const managerResults =
        managers.map((m) => ({
          type: "Manager",
          label: m.name,
          route: `/admin/managers?search=${encodeURIComponent(
            m.name
          )}`,
        }));

      const projectResults =
        projects.map((p) => ({
          type: "Project",
          label: p.title,
          route: `/admin/projects?search=${encodeURIComponent(
            p.title
          )}`,
        }));

      setSearchData([
        ...departmentResults,
        ...employeeResults,
        ...managerResults,
        ...projectResults,
      ]);
    };

    loadSearchData();

  }, []);

  // ================= SEARCH FILTER =================
  const normalize = (v) =>
    String(v || "")
      .trim()
      .toLowerCase();

  const filteredResults =
    searchTerm.trim().length > 0
      ? searchData.filter((item) =>
          normalize(item.label).includes(
            normalize(searchTerm)
          )
        )
      : [];

  // ================= HANDLE CLICK =================
  const handleResultClick = (item) => {

    navigate(item.route);

    setSearchTerm("");
  };

  return (

    <div className="admin-layout">

      {/* SIDEBAR */}
      <AdminSidebar />

      {/* CONTENT */}
      <div className="admin-content">

        {/* ================= TOPBAR ================= */}
        <div className="admin-topbar">

          <div className="admin-search-wrapper">

            <input
              type="text"
              placeholder="Search employees, projects, departments..."
              className="admin-search"
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
            />

            {/* SEARCH DROPDOWN */}
            {filteredResults.length > 0 && (
              <div className="search-dropdown">

                {filteredResults.map(
                  (item, index) => (

                    <div
                      key={index}
                      className="search-item"
                      onClick={() =>
                        handleResultClick(item)
                      }
                    >

                      <span className="search-name">
                        {item.label}
                      </span>

                      <span className="search-type">
                        {item.type}
                      </span>

                    </div>
                  )
                )}

              </div>
            )}

          </div>

          {/* PROFILE */}
          <div className="admin-profile">

            <span>C Balasubramanian</span>

            <button
              className="home-btn"
              onClick={() => navigate("/")}
              style={{ marginLeft: "10px" }}
            >
              Home
            </button>

          </div>

        </div>

        {/* PAGE CONTENT */}
        {children}

      </div>
    </div>
  );
}

export default AdminLayout;