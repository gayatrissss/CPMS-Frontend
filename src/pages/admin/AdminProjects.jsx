import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { API } from "../../utils/api"; // <-- use API instance
import "../../styles/departments.css";

function AdminProjects() {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const [projects, setProjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [newProject, setNewProject] = useState({
    title: "",
    department_id: "",
    start_date: "",
    end_date: "",
    status: "active",
  });
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  /* =========================
     FETCH PROJECTS
  ========================= */
  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get("/projects"); // <-- API handles token
      setProjects(res.data);
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Failed to fetch projects. Make sure you are logged in as admin.");
    } finally {
      setLoading(false);
    }
  }, []);

  /* =========================
     FETCH DEPARTMENTS
  ========================= */
const fetchDepartments = useCallback(async () => {
  try {
    const res = await API.get("/departments");

    let activeDepartments = res.data.filter(d => d.is_active === 1);

    // 🔥 include current project's department if editing
    if (editId) {
      const currentDept = res.data.find(
        d => d.id === Number(newProject.department_id)
      );

      if (currentDept && !activeDepartments.some(d => d.id === currentDept.id)) {
        activeDepartments.push(currentDept);
      }
    }

    setDepartments(activeDepartments);
  } catch (err) {
    console.error(err);
  }
}, [editId, newProject.department_id]);

  /* =========================
     INITIAL LOAD
  ========================= */
  useEffect(() => {
    fetchProjects();
    fetchDepartments();
  }, [fetchProjects, fetchDepartments]);

  /* 🔄 SYNC URL SEARCH */
  useEffect(() => {
    if (urlSearch) setSearchTerm(urlSearch);
  }, [urlSearch]);

  /* =========================
     HANDLE FORM CHANGE
  ========================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewProject({ ...newProject, [name]: value });
  };

  /* =========================
     ADD / UPDATE PROJECT
  ========================= */
  const addOrUpdateProject = async (e) => {
    e.preventDefault();
    if (!newProject.title || !newProject.department_id) {
      alert("Title and Department are required");
      return;
    }

    try {
      if (editId) {
        await API.put(`/projects/${editId}`, newProject); // <-- API handles token
        alert("Project updated");
        setEditId(null);
      } else {
        await API.post("/projects", newProject);
        alert("Project created");
      }

      setNewProject({
        title: "",
        department_id: "",
        start_date: "",
        end_date: "",
        status: "active",
      });

      fetchProjects(); // refresh list
    } catch (err) {
      console.error(err.response?.data || err);
      alert(err.response?.data?.message || "Failed to save project");
    }
  };
const formatDateForInput = (dateStr) => {
  if (!dateStr) return "";

  const d = new Date(dateStr);
  
  // fix timezone issue
  const offset = d.getTimezoneOffset();
  const corrected = new Date(d.getTime() - offset * 60 * 1000);

  return corrected.toISOString().split("T")[0];
};
  /* =========================
     EDIT
  ========================= */
const handleEdit = (project) => {
  setEditId(project.id);

  setNewProject({
    ...project,
    start_date: formatDateForInput(project.start_date),
    end_date: formatDateForInput(project.end_date),
  });
};
  /* =========================
     DELETE
  ========================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await API.delete(`/projects/${id}`);
      fetchProjects();
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Failed to delete project");
    }
  };

  /* =========================
     FILTER
  ========================= */
  const filteredProjects = projects.filter((p) =>
    `${p.title} ${p.department_id} ${p.status}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-CA"); // YYYY-MM-DD
  };

  return (
    <div className="departments-page">
      <div className="main-content">
        <div className="departments-header">
          <h1>Projects</h1>
          <input
            type="text"
            placeholder="Search projects..."
            className="dept-search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* FORM */}
        <form className="dept-form" onSubmit={addOrUpdateProject}>
          <input
            type="text"
            name="title"
            placeholder="Project Title"
            value={newProject.title}
            onChange={handleChange}
            required
          />
          <select
            name="department_id"
            value={newProject.department_id}
            onChange={handleChange}
            required
          >
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            name="start_date"
            value={newProject.start_date || ""}
            onChange={handleChange}
          />
          <input
            type="date"
            name="end_date"
            value={newProject.end_date || ""}
            onChange={handleChange}
          />
          <select
            name="status"
            value={newProject.status}
            onChange={handleChange}
          >
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="on_hold">On Hold</option>
          </select>

          <button type="submit">{editId ? "Update" : "Add"} Project</button>
        </form>

        {loading ? (
          <p>Loading projects...</p>
        ) : (
          <table className="dept-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Department</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan="7" className="no-data" data-label="Message">
                    No projects found
                  </td>
                </tr>
              ) : (
                filteredProjects.map((p) => (
  <tr key={p.id}>
    <td data-label="ID">{p.id}</td>

    <td data-label="Title">
      {p.title}
    </td>

    <td data-label="Department">
      {departments.find((d) => d.id === p.department_id)?.name || p.department_id}
    </td>

    <td data-label="Start Date">
      {formatDate(p.start_date)}
    </td>

    <td data-label="End Date">
      {formatDate(p.end_date)}
    </td>

    <td
      data-label="Status"
      className={p.status.toLowerCase()}
    >
      {p.status}
    </td>

    <td data-label="Actions">
      <button
        className="edit-btn"
        onClick={() => handleEdit(p)}
      >
        Edit
      </button>
      <button
        className="delete-btn"
        onClick={() => handleDelete(p.id)}
      >
        Delete
      </button>
    </td>
  </tr>
))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminProjects;
