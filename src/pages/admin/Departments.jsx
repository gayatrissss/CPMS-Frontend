import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { API } from "../../utils/api"; // ✅ use central API
import "../../styles/departments.css";

function Departments() {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const [departments, setDepartments] = useState([]);
  const [deptName, setDeptName] = useState("");
  const [description, setDescription] = useState("");
  const [editId, setEditId] = useState(null);
  const [status, setStatus] = useState("Active");

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setSearchTerm(urlSearch);
  }, [urlSearch]);

  /* ======================
     FETCH FROM BACKEND
  ====================== */
  const fetchDepartments = async () => {
    try {
      const res = await API.get("/departments"); // ✅ no token/manual headers

      setDepartments(
        res.data.map((d) => ({
          id: d.id,
          name: d.name,
          description: d.description,
          status: d.is_active ? "Active" : "Inactive",
        }))
      );
    } catch (err) {
      console.error("Fetch error:", err.response?.data || err);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  /* ======================
     LOG ACTION (LOCAL)
  ====================== */
  const logAction = (user, action, module, status = "Success") => {
    const logs = JSON.parse(localStorage.getItem("userActions")) || [];
    logs.push({
      id: logs.length ? logs[logs.length - 1].id + 1 : 1,
      user: user || "Admin",
      action,
      module,
      date: new Date().toLocaleString(),
      status,
    });
    localStorage.setItem("userActions", JSON.stringify(logs));
  };

  /* ======================
     CREATE & UPDATE
  ====================== */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!deptName.trim()) return;

    const payload = {
      name: deptName,
      description,
      is_active: status === "Active" ? 1 : 0, // ✅ important
    };

    try {
      if (editId) {
        await API.put(`/departments/${editId}`, payload);
        logAction("Admin", `Updated Department "${deptName}"`, "Departments");
      } else {
        await API.post("/departments", payload);
        logAction("Admin", `Added Department "${deptName}"`, "Departments");
      }

      // Reset
      setDeptName("");
      setDescription("");
      setStatus("Active");
      setEditId(null);

      fetchDepartments();
    } catch (err) {
      console.error("Submit error:", err.response?.data || err);
    }
  };

  /* ======================
     EDIT
  ====================== */
  const handleEdit = (dept) => {
    setEditId(dept.id);
    setDeptName(dept.name);
    setDescription(dept.description || "");
    setStatus(dept.status);
  };

  /* ======================
     DELETE
  ====================== */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this department?")) return;

    try {
      await API.delete(`/departments/${id}`);
      logAction("Admin", `Deleted Department ID ${id}`, "Departments");
      fetchDepartments();
    } catch (err) {
      console.error("Delete error:", err.response?.data || err);
    }
  };

  /* ======================
     FILTER SEARCH
  ====================== */
  const filteredDepartments = departments.filter((dept) =>
    `${dept.name} ${dept.status}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="departments-page">

      {/* HEADER */}
      <div className="departments-header">
        <h1>Departments</h1>

        <input
          type="text"
          placeholder="Search departments..."
          className="dept-search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* FORM */}
      <form className="dept-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Department name"
          value={deptName}
          onChange={(e) => setDeptName(e.target.value)}
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <select
          className="dept-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button type="submit">
          {editId ? "Update" : "Add"} Department
        </button>
      </form>

      {/* TABLE */}
      <table className="dept-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Department</th>
            <th>Status</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredDepartments.length === 0 ? (
            <tr>
              <td colSpan="5" className="no-data">
                No departments found
              </td>
            </tr>
          ) : (
            filteredDepartments.map((dept) => (
              <tr key={dept.id}>
                <td>{dept.id}</td>
                <td>{dept.name}</td>

                <td
                  className={
                    dept.status === "Active" ? "active" : "inactive"
                  }
                >
                  {dept.status}
                </td>

                <td>{dept.description}</td>

                <td>
                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(dept)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(dept.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>

      </table>
    </div>
  );
}

export default Departments;