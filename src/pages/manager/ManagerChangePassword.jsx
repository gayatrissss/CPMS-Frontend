import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_API } from "../../utils/api";
import "../../styles/changePassword.css";

function ManagerChangePassword() {
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    // ----------------------
    // 1️⃣ Basic Validation
    // ----------------------
    if (!oldPassword || !newPassword || !confirmPassword) {
      alert("All fields are required");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      alert("New password must be at least 6 characters long");
      return;
    }

    setLoading(true);

    try {
      const res = await AUTH_API.put("/auth/change-password", {
        oldPassword,
        newPassword,
      });

      alert(res.data.message || "Password updated successfully");

      // ----------------------
      // 2️⃣ Logout after change
      // ----------------------
      localStorage.removeItem("authToken");
      navigate("/login");
    } catch (err) {
      console.error("CHANGE PASSWORD ERROR:", err);
      alert(err.response?.data?.message || err.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-page">
      <div className="change-password-card">
        <h2>Change Password</h2>

        <label>Old Password</label>
        <input
          type="password"
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          placeholder="Enter old password"
        />

        <label>New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter new password"
        />

        <label>Confirm New Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
        />

        <div className="change-password-actions">
          <button className="cancel-btn" onClick={() => navigate(-1)} disabled={loading}>
            Cancel
          </button>
          <button className="save-btn" onClick={handleChangePassword} disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ManagerChangePassword;
