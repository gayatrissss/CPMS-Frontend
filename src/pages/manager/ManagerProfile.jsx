import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_API } from "../../utils/api"; // ✅ Use AUTH_API from your api.js
import "../../styles/managerProfile.css";

function ManagerProfile() {
  const navigate = useNavigate();
  const fileRef = useRef();
  const originalRef = useRef(null);

  const [manager, setManager] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobileno: "",
    department: "",
  });

  /* =========================
     LOAD PROFILE
  ========================= */
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await AUTH_API.get("/auth/users/me"); // ✅ replaced axios
        const user = res.data;

        setManager(user);
        setForm({
          name: user.name || "",
          emailid: user.email || "",
          mobileno: user.mobile || "",
          department: user.department_name || "",
        });

        if (user.avatar) setAvatar(user.avatar);
      } catch (err) {
        console.error("LOAD PROFILE ERROR:", err);
      }
    };

    fetchProfile();
  }, []);

  /* =========================
     AVATAR UPLOAD
  ========================= */
  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => setAvatar(null);

  /* =========================
     EDIT / CANCEL / SAVE
  ========================= */
  const handleEdit = () => {
    originalRef.current = { form: { ...form }, avatar };
    setEditMode(true);
  };

  const handleCancel = () => {
    setForm(originalRef.current.form);
    setAvatar(originalRef.current.avatar);
    setEditMode(false);
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("email", form.emailid);
      formData.append("mobile", form.mobileno);
      if (fileRef.current?.files[0]) {
        formData.append("avatar", fileRef.current.files[0]);
      }
      // eslint-disable-next-line no-unused-vars
      const res = await AUTH_API.put("/auth/users/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" }, // token handled automatically
      });

      // update local state
      setManager({ ...manager, ...form, avatar });
      setEditMode(false);
    } catch (err) {
      console.error("UPDATE PROFILE ERROR:", err);
      alert("Failed to update profile");
    }
  };

  if (!manager) return null;

  const initials = manager.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="manager-profile-page">
      <div className="profile-card">
        {/* AVATAR */}
        <div
          className={`profile-avatar ${editMode ? "editable" : ""}`}
          onClick={() => editMode && fileRef.current.click()}
        >
          {avatar ? <img src={avatar} alt="avatar" /> : <div className="avatar-initials">{initials}</div>}
          {editMode && <div className="avatar-overlay">Upload</div>}
        </div>

        {/* REMOVE BUTTON */}
        {editMode && avatar && (
          <button className="remove-avatar-btn" onClick={handleRemoveAvatar}>
            Remove Photo
          </button>
        )}

        <input type="file" accept="image/*" ref={fileRef} hidden onChange={handleAvatarUpload} />

        <h2>My Profile</h2>

        {/* FIELDS */}
        {["name", "emailid", "mobileno"].map((field) => (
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
          <input value={form.department} disabled />
        </div>

        {/* ACTIONS */}
        <div className="profile-actions">
          {!editMode && (
            <>
              <button onClick={handleEdit}>Edit Profile</button>
              <button className="back-btn" onClick={() => navigate("/manager-dashboard")}>Back</button>
            </>
          )}
          {editMode && (
            <>
              <button onClick={handleSave}>Save</button>
              <button className="cancel-btn" onClick={handleCancel}>Cancel</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManagerProfile;
