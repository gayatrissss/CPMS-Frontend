import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API } from "../utils/api"; // ✅ axios instance
import "../styles/employees.css";

function Employees() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  /* =========================
     STATE
  ========================= */
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [department, setDepartment] = useState("");

  const [customFields, setCustomFields] = useState({});
  const [fieldConfig, setFieldConfig] = useState([]);

  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState("text");
  const [showNewFieldInput, setShowNewFieldInput] = useState(false);

  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  /* =========================
     LOAD FIELD CONFIG
  ========================= */
  useEffect(() => {
    const saved = localStorage.getItem("employee_fields");
    if (saved) setFieldConfig(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("employee_fields", JSON.stringify(fieldConfig));
  }, [fieldConfig]);

  /* =========================
     ADD FIELD
  ========================= */
  /* ADD FIELD */
  const addField = () => {
    if (showNewFieldInput) {
      if (!newFieldName) return;

      const fieldKey = newFieldName.toLowerCase().replace(/\s+/g, "_");

      const exists = fieldConfig.some((f) => f.name === fieldKey);
      if (exists) {
        alert("Field already exists!");
        return;
      }

      const newField = {
        name: fieldKey,
        label: newFieldName,
        type: newFieldType,
      };

      setFieldConfig([...fieldConfig, newField]);
      setCustomFields({ ...customFields, [fieldKey]: "" });

      setNewFieldName("");
      setShowNewFieldInput(false);
    } else {
      const selected = fieldConfig.find(f => f.label === newFieldName);
      if (!selected) return;

    if (customFields.hasOwnProperty(selected.name)) {
  alert("Field already added!");
  return;
}
      setCustomFields({
        ...customFields,
        [selected.name]: "",
      });
       setShowNewFieldInput(false);
       setNewFieldName("");
    }

  };
  /* =========================
     FETCH EMPLOYEES
  ========================= */
  const fetchEmployees = useCallback(async () => {
    try {
      const res = await API.get("/auth/users");

      const employeeData = res.data.filter(
        (u) => u.role === "employee"
      );

      setEmployees(
  employeeData.map((emp) => ({
    id: emp.id,
    name: emp.name,
    email: emp.email,
    mobile: emp.mobile,
    department_id: emp.department_id,
    department: emp.department,
    custom_fields: emp.custom_fields || {},
  }))
);

// ✅ ADD THIS BELOW
const allOldFields = new Set();

employeeData.forEach(emp => {
  Object.keys(emp.custom_fields || {}).forEach(key => {
    allOldFields.add(key);
  });
});

// merge into fieldConfig
setFieldConfig(prev => {
  const existingKeys = new Set(prev.map(f => f.name));

  const newFields = Array.from(allOldFields)
    .filter(key => !existingKeys.has(key))
    .map(key => {
  let type = "text";

  const lowerKey = key.toLowerCase();

  if (lowerKey.includes("date") || lowerKey.includes("dob")) {
    type = "date";
  } else if (lowerKey.includes("amount") || lowerKey.includes("salary") || lowerKey.includes("number")) {
    type = "number";
  }

  return {
    name: key,
    label: key.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
    type
  };
});

  return [...prev, ...newFields];
});
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Failed to fetch employees");
    }
  }, []);

  /* =========================
     FETCH DEPARTMENTS
  ========================= */
  const fetchDepartments = useCallback(async () => {
    try {
      const res = await API.get("/departments");

      const activeDepartments = res.data.filter(
        (d) => d.is_active === 1
      );

      setDepartments(activeDepartments);
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Failed to fetch departments");
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, [fetchEmployees, fetchDepartments]);

  useEffect(() => {
    if (urlSearch) setSearchTerm(urlSearch);
  }, [urlSearch]);

  /* =========================
     SUBMIT
  ========================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !mobile || !department) {
      alert("All fields required");
      return;
    }

    const indianMobileRegex = /^[6-9]\d{9}$/;
if (!indianMobileRegex.test(mobile)) {
  alert("Enter valid Indian mobile number");
  return;
}

    try {
      if (editId) {
        await API.put(`/auth/users/${editId}`, {
          name,
          email,
          mobile,
          department_id: Number(department),
          custom_fields: customFields,
        });

        alert("Updated");
      } else {
        await API.post("/auth/register-user", {
          name,
          email,
          mobile,
          role: "employee",
          department_id: Number(department),
          custom_fields: customFields,
        });

        alert("Created");
      }

      setName("");
      setEmail("");
      setMobile("");
      setDepartment("");
      setCustomFields({});
      setEditId(null);

      fetchEmployees();
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Error");
    }
  };

  /* =========================
     EDIT
  ========================= */
 const handleEdit = (emp) => {
  setEditId(emp.id);
  setName(emp.name);
  setEmail(emp.email);
  setMobile(emp.mobile);
  setDepartment(emp.department_id);

  // ✅ ONLY existing employee fields
  setCustomFields(emp.custom_fields || {});
};

  /* =========================
     DELETE
  ========================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete employee?")) return;

    try {
      await API.delete(`/auth/users/${id}`);
      fetchEmployees();
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Delete failed");
    }
  };

  /* =========================
     REMOVE FIELD
  ========================= */
  const removeField = (fieldName) => {
  const updatedValues = { ...customFields };
  delete updatedValues[fieldName];
  setCustomFields(updatedValues);
};


  /* =========================
     FILTER
  ========================= */
  const filteredEmployees = employees.filter((emp) =>
    `${emp.name} ${emp.email} ${emp.mobile} ${emp.department}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="employees-page">

      {/* HEADER */}
      <div className="employees-header">
        <h2>Employees</h2>
        <input 
        placeholder="Search Employees"
        value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      </div>

      {/* FIELD SELECT */}
      <div className="employee-form">
        <h4>Add Custom Field</h4>

        {!showNewFieldInput ? (
          <select
            value={newFieldName}
            onChange={(e) => {
              if (e.target.value === "__new__") {
                setShowNewFieldInput(true);
                setNewFieldName("");
              } else {
                setNewFieldName(e.target.value);
              }
            }}
          >
            <option value="">Select Field</option>
            {fieldConfig.map(f => (
              <option key={f.name} value={f.label}>{f.label}</option>
            ))}
            <option value="__new__">+ Add New Field</option>
          </select>
        ) : (
          <>
            <input
              placeholder="New Field Name"
              value={newFieldName}
              onChange={(e) => setNewFieldName(e.target.value)}
            />
            <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}>
              <option value="text">Text</option>
              <option value="date">Date</option>
              <option value="number">Number</option>
            </select>
          </>
        )}

        <button type="button" onClick={addField}>Add</button>
      </div>

      {/* FORM */}
      <form className="employee-form" onSubmit={handleSubmit}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Name" />
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />

        <input value={mobile} onChange={e => setMobile(e.target.value)} placeholder="Mobile" />

        <select value={department} onChange={e => setDepartment(e.target.value)}>
          <option value="">Department</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>

        {Object.keys(customFields).map(key => {
  const field = fieldConfig.find(f => f.name === key);

  return (
    <div key={key}>
      <input
        type={field?.type || "text"}   // ✅ IMPORTANT FIX
        value={customFields[key]}
        onChange={(e) =>
          setCustomFields({
            ...customFields,
            [key]: e.target.value
          })
        }
        placeholder={field?.label || key}
      />
      <button type="button" onClick={() => removeField(key)}>❌</button>
    </div>
  );
})}

        <button type="submit">Save</button>
      </form>

      {/* TABLE */}
      <table className="employees-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Mobile</th>
            <th>Email</th>
            <th>Department</th>
            <th>Custom Fields</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredEmployees.map((emp) => (
            <tr key={emp.id}>
              <td>{emp.id}</td>

              <td onClick={() => navigate(`/admin/employees/${emp.id}`)}>
                {emp.name}
              </td>

              <td>{emp.mobile}</td>
              <td>{emp.email}</td>
              <td>{emp.department}</td>

              <td>
                {Object.entries(emp.custom_fields || {}).map(([key, value]) => (
                  <div key={key}>
                    <strong>{key}:</strong> {value}
                  </div>
                ))}
              </td>

              <td>
                <button className="edit-btn" onClick={() => handleEdit(emp)}>
                  Edit
                </button>
                <button className="delete-btn" onClick={() => handleDelete(emp.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}

export default Employees;