import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { API } from "../utils/api";
import "../styles/managers.css";

function Managers() {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const [managers, setManagers] = useState([]);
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

  /* LOAD CONFIG */
  useEffect(() => {
    const saved = localStorage.getItem("manager_fields");
    if (saved) setFieldConfig(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("manager_fields", JSON.stringify(fieldConfig));
  }, [fieldConfig]);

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

      setNewFieldName("");
    }
  };

  /* FETCH */
  const fetchManagers = useCallback(async () => {
    try {
      const res = await API.get("/auth/users");

      const data = res.data.filter((u) => u.role === "manager");

      setManagers(
        data.map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          mobile: m.mobile,
          department: m.department,
          department_id: m.department_id,
          custom_fields: m.custom_fields || {},
        }))
      );

      /* AUTO ADD OLD FIELDS */
      const allOldFields = new Set();

      data.forEach(m => {
        Object.keys(m.custom_fields || {}).forEach(key => {
          allOldFields.add(key);
        });
      });

      setFieldConfig(prev => {
        const existingKeys = new Set(prev.map(f => f.name));

        const newFields = Array.from(allOldFields)
          .filter(key => !existingKeys.has(key))
          .map(key => {
            let type = "text";
            const lowerKey = key.toLowerCase();

            if (lowerKey.includes("date") || lowerKey.includes("dob")) {
              type = "date";
            } else if (
              lowerKey.includes("amount") ||
              lowerKey.includes("salary") ||
              lowerKey.includes("number")
            ) {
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
    }
  }, []);

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await API.get("/departments");
      setDepartments(res.data.filter(d => d.is_active === 1));
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchManagers();
    fetchDepartments();
  }, [fetchManagers, fetchDepartments]);

  useEffect(() => {
    setSearchTerm(urlSearch);
  }, [urlSearch]);

  /* SUBMIT */
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await API.put(`/auth/users/${editId}`, {
          name,
          email,
          mobile,
          role: "manager",
          department_id: Number(department),
          custom_fields: customFields,
        });
      } else {
        await API.post("/auth/register-user", {
          name,
          email,
          mobile,
          role: "manager",
          department_id: Number(department),
          custom_fields: customFields,
        });
      }

      setName("");
      setEmail("");
      setMobile("");
      setDepartment("");
      setCustomFields({});
      setEditId(null);

      fetchManagers();
    } catch (err) {
      console.error(err);
    }
  };

  /* EDIT */
  const handleEdit = (mgr) => {
  setEditId(mgr.id);
  setName(mgr.name);
  setEmail(mgr.email);
  setMobile(mgr.mobile);
  setDepartment(mgr.department_id);

  // ✅ ONLY manager ke existing fields
  setCustomFields(mgr.custom_fields || {});
};
  /* DELETE */
  const handleDelete = async (id) => {
    await API.delete(`/auth/users/${id}`);
    fetchManagers();
  };

  /* REMOVE FIELD (FIXED) */
  const removeField = (fieldName) => {
    const updated = { ...customFields };
    delete updated[fieldName];
    setCustomFields(updated);
  };

  const filteredManagers = managers.filter(mgr =>
    `${mgr.name} ${mgr.email} ${mgr.mobile} ${mgr.department}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="managers-page">

      <div className="managers-header">
        <h2>Managers</h2>
        <input 
        placeholder="Search Managers"
        value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      </div>

      {/* DROPDOWN FIELD SELECT */}
      <div className="manager-form">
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
      <form className="manager-form" onSubmit={handleSubmit}>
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
                type={field?.type || "text"}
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
      <table className="managers-table">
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
          {filteredManagers.map((mgr) => (
            <tr key={mgr.id}>
              <td>{mgr.id}</td>
              <td>{mgr.name}</td>
              <td>{mgr.mobile}</td>
              <td>{mgr.email}</td>
              <td>{mgr.department}</td>

              <td>
                {Object.entries(mgr.custom_fields || {}).map(([key, value]) => (
                  <div key={key}>
                    <strong>{key}:</strong> {value}
                  </div>
                ))}
              </td>

              <td>
                <button className="edit-btn" onClick={() => handleEdit(mgr)}>Edit</button>
                <button className="delete-btn" onClick={() => handleDelete(mgr.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Managers;