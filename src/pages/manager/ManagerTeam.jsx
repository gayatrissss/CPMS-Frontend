import { useEffect, useState } from "react";
import { AUTH_API } from "../../utils/api"; // ✅ import AUTH_API
import "../../styles/managerDashboard.css";

function ManagerTeam() {
  const [projectsSummary, setProjectsSummary] = useState([]);
  const [projects, setProjects] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [employees, setEmployees] = useState([]);
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterProjectId, setFilterProjectId] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch manager dashboard (projects + employees)
        const dashRes = await AUTH_API.get("/manager/dashboard");
        const dashData = dashRes.data || {};

        const dept = dashData.employees?.[0]?.department_name || "";
        setDepartment(dept);

        const deptProjects = Array.isArray(dashData.projects)
          ? dashData.projects.filter(
              (p) => p.department_id === dashData.employees?.[0]?.department_id
            )
          : [];

        setProjects(deptProjects);
        setEmployees(Array.isArray(dashData.employees) ? dashData.employees : []);

        // Fetch tasks per project
        const summary = await Promise.all(
          deptProjects.map(async (project) => {
            const tasksRes = await AUTH_API.get(`/projects/${project.id}/tasks`);
            const tasks = Array.isArray(tasksRes.data) ? tasksRes.data : [];

            // Only employees in this department
            const employeesAssigned = [
              ...new Set(
                tasks
                  .map((t) => {
                    const emp = dashData.employees.find((e) => e.name === t.assignedTo);
                    return emp?.department_id === project.department_id ? t.assignedTo : null;
                  })
                  .filter(Boolean)
              ),
            ];

            return {
              projectId: project.id,
              projectName: project.title,
              totalTasks: tasks.length,
              employeesAssigned,
            };
          })
        );

        setProjectsSummary(summary);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching department projects/tasks:", err);
        setProjectsSummary([]);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filtered summary based on selected project
  const filteredSummary =
    filterProjectId === "all"
      ? projectsSummary
      : projectsSummary.filter((p) => p.projectId === Number(filterProjectId));

  if (loading)
    return (
      <p style={{ textAlign: "center", marginTop: "50px" }}>
        Loading department projects & tasks...
      </p>
    );

  if (projectsSummary.length === 0)
    return (
      <p style={{ textAlign: "center", marginTop: "50px" }}>
        No projects/tasks found for your department
      </p>
    );

  return (
    <div className="manager-page">
      <h2 style={{ marginBottom: "20px" }}>👥 MY TEAM</h2>
      <p style={{ marginBottom: "20px" }}>
        Department: <strong>{department}</strong>
      </p>

      {/* ===================== FILTER DROPDOWN ===================== */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ marginRight: "10px" }}>Filter by Project:</label>
        <select
          value={filterProjectId}
          onChange={(e) => setFilterProjectId(e.target.value)}
          style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #ccc" }}
        >
          <option value="all">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {/* ===================== TABLE ===================== */}
      <table
        className="manager-table"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
        }}
      >
        <thead style={{ background: "#f4f6f8" }}>
          <tr>
            <th style={{ padding: "12px", textAlign: "left" }}>Project</th>
            <th style={{ padding: "12px", textAlign: "left" }}>Total Tasks</th>
            <th style={{ padding: "12px", textAlign: "left" }}>Employees Assigned</th>
          </tr>
        </thead>
        <tbody>
          {filteredSummary.map((proj, idx) => (
            <tr
              key={idx}
              style={{
                borderBottom: "1px solid #e0e0e0",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#f9f9f9")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
            >
              <td style={{ padding: "12px" }}>{proj.projectName}</td>
              <td style={{ padding: "12px" }}>{proj.totalTasks}</td>
              <td style={{ padding: "12px" }}>
                {proj.employeesAssigned.length > 0
                  ? proj.employeesAssigned.join(", ")
                  : "No tasks assigned"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ManagerTeam;
