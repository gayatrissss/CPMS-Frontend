import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AUTH_API } from "../../utils/api"; // ✅ use AUTH_API
import "../../styles/employeeTeam.css";

const EmployeeTeam = () => {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState("");

  /* =========================
     INIT SEARCH PARAM
  ========================= */
  useEffect(() => {
    if (urlSearch) setSearch(urlSearch);
  }, [urlSearch]);

  /* =========================
     FETCH TEAM
  ========================= */
  useEffect(() => {
    const fetchTeam = async () => {
      try {
        setLoading(true);
        const res = await AUTH_API.get("/auth/my-team");

        const rows = res.data.data || res.data;
        groupTeamByEmployee(rows);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch team members");
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, []);

  /* =========================
     GROUP TEAM BY EMPLOYEE
  ========================= */
  const groupTeamByEmployee = (rows) => {
    const grouped = {};

    rows.forEach((row) => {
      if (!grouped[row.id]) {
        grouped[row.id] = { ...row, projects: [row.project_title] };
      } else {
        grouped[row.id].projects.push(row.project_title);
      }
    });

    setTeam(Object.values(grouped));
  };

  /* =========================
     FILTER TEAM
  ========================= */
  const filteredTeam = team.filter((m) =>
    `${m.name} ${m.email} ${m.mobile} ${m.role} ${m.department_name} ${m.projects.join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) return <p className="employee-team-page">Loading team...</p>;
  if (error) return <p className="employee-team-page">{error}</p>;

  return (
    <div className="employee-team-page">
      <div className="employee-team-header">
        <h2>👥 My Team</h2>

        <input
          type="text"
          className="team-search"
          placeholder="Search team members..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredTeam.length === 0 ? (
        <p>No matching team members found</p>
      ) : (
        <div className="team-card">
          <table className="team-table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Role</th>
                <th>Department</th>
                <th>Projects</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeam.map((member, index) => (
                <tr key={member.id}>
                  <td>{index + 1}</td>
                  <td>{member.name}</td>
                  <td>{member.email}</td>
                  <td>{member.mobile}</td>
                  <td>{member.role}</td>
                  <td>{member.department_name}</td>
                  <td>{member.projects.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EmployeeTeam;
