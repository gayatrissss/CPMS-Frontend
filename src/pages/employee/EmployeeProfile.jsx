import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_API } from "../../utils/api"; // ✅ use AUTH_API
import "../../styles/employeeProfile.css";

function EmployeeProfile() {
  const navigate = useNavigate();
  const fileRef = useRef();

  const [employee, setEmployee] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    department: "",
  });

  /* =========================
     LOAD PROFILE FROM BACKEND
  ========================= */
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await AUTH_API.get("/auth/users/me");
        setEmployee(data);
        setForm({
          name: data.name,
          email: data.email,
          mobile: data.mobile,
          department: data.department_name || "",
        });
        setAvatar(data.avatar || null);
      } catch (err) {
        console.error("FETCH PROFILE ERROR:", err);
      }
    };
    fetchProfile();
  }, []);

  /* =========================
     AVATAR HANDLERS
  ========================= */
  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => setAvatar(null);

  const handleEdit = () => setEditMode(true);
  const handleCancel = () => {
    setForm({
      name: employee.name,
      email: employee.email,
      mobile: employee.mobile,
      department: employee.department_name || "",
    });
    setAvatar(employee.avatar || null);
    setEditMode(false);
  };

  /* =========================
     SAVE TO BACKEND
  ========================= */
  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("mobile", form.mobile);

      if (fileRef.current?.files[0]) {
        formData.append("avatar", fileRef.current.files[0]);
      }
      if (!avatar) {
      formData.append("removeAvatar", "true");
  }
      const { data } = await AUTH_API.put("/auth/users/profile", formData);
      alert(data.message);

      // Update local state
      setEmployee(data.user);
      setAvatar(data.user.avatar || null);
      localStorage.setItem("user", JSON.stringify(data.user));
      setEditMode(false);
    } catch (err) {
      console.error("UPDATE PROFILE ERROR:", err);
      alert("Failed to update profile");
    }
  };

  if (!employee) return null;

  const initials = employee.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="employee-profile-page">
      <div className="profile-card">
        {/* AVATAR */}
        <div
          className={`profile-avatar ${editMode ? "editable" : ""}`}
          onClick={() => editMode && fileRef.current.click()}
        >
          {avatar ? (
            <img src={avatar} alt="avatar" />
          ) : (
            <div className="avatar-initials">{initials}</div>
          )}
          {editMode && <div className="avatar-overlay">Upload</div>}
        </div>

        {editMode && avatar && (
          <button
            type="button"
            className="remove-avatar-btn"
            onClick={handleRemoveAvatar}
          >
            Remove Photo
          </button>
        )}

        <input
          type="file"
          accept="image/*"
          ref={fileRef}
          hidden
          onChange={handleAvatarUpload}
        />

        <h2>My Profile</h2>

        {/* FIELDS */}
        {["name", "email", "mobile"].map((field) => (
          <div className="profile-field" key={field}>
            <label>{field.toUpperCase()}</label>
            <input
              value={form[field]}
              readOnly={!editMode}
              className={editMode ? "editable-input" : "readonly-input"}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            />
          </div>
        ))}

        <div className="profile-field">
          <label>DEPARTMENT</label>
          <input value={form.department} readOnly />
        </div>

        {/* ACTIONS */}
        <div className="profile-actions">
          {!editMode ? (
            <>
              <button onClick={handleEdit}>Edit Profile</button>
              <button
                className="back-btn"
                onClick={() => navigate("/employee-dashboard")}
              >
                Back
              </button>
            </>
          ) : (
            <>
              <button onClick={handleSave}>Save</button>
              <button className="cancel-btn" onClick={handleCancel}>
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmployeeProfile;
