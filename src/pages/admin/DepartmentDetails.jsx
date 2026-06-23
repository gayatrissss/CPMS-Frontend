import { useState, useEffect } from "react";
import "../../styles/departmentDetails.css";

function DepartmentDetails() {
  const safeParse = (key, fallback) => {
    try {
      const v = localStorage.getItem(key);
      if (!v || v === "undefined") return fallback;
      return JSON.parse(v);
    } catch {
      return fallback;
    }
  };

  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [departmentEmployees, setDepartmentEmployees] = useState([]);

  /* Load all departments */
  useEffect(() => {
    const allDepartments = safeParse("departments", []);
    setDepartments(allDepartments);
  }, []);

  /* When department changes, load its manager + employees */
  useEffect(() => {
    if (!selectedDepartment) {
      setDepartmentEmployees([]);
      return;
    }

    // Reset state first to avoid showing old data
    setDepartmentEmployees([]);

    const allEmployees = safeParse("adminEmployees", []);
    const allManagers = safeParse("adminManagers", []);

    // Manager of this department only
    const manager = allManagers
      .filter(
        (m) =>
          String(m.department || "").toLowerCase() ===
          String(selectedDepartment.name || "").toLowerCase()
      )
      .map((m) => ({ ...m, role: "Manager" }));

    // Employees of this department
    const employees = allEmployees
      .filter(
        (emp) =>
          String(emp.department || "").toLowerCase() ===
          String(selectedDepartment.name || "").toLowerCase()
      )
      .map((emp) => ({ ...emp, role: "Employee" }));

    // Update state with fresh array
    setDepartmentEmployees([...manager, ...employees]);
  }, [selectedDepartment]);

  /* Handle department selection */
  const handleDepartmentSelect = (departmentId) => {
    const dept = departments.find((d) => String(d.id) === String(departmentId));
    setSelectedDepartment(dept || null);
  };

  return (
    <div className="department-details-container">
      <h2>Department Details</h2>

      {/* Department Dropdown */}
      <div className="department-dropdown">
        <select
          value={selectedDepartment ? selectedDepartment.id : ""}
          onChange={(e) => handleDepartmentSelect(e.target.value)}
        >
          <option value="">Select a Department</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {/* Department Status */}
      {selectedDepartment && selectedDepartment.status && (
        <div className="department-info">
          <p>
            <b>Status:</b> {selectedDepartment.status}
          </p>
        </div>
      )}

      {/* Employees + Manager Table */}
      {selectedDepartment && (
        <table className="employees-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {departmentEmployees.length === 0 ? (
              <tr>
                <td colSpan="2" style={{ textAlign: "center" }}>
                  No employees in this department
                </td>
              </tr>
            ) : (
              departmentEmployees.map((emp) => (
                <tr key={emp.id}>
                  <td>{emp.name}</td>
                  <td>{emp.role}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default DepartmentDetails;
