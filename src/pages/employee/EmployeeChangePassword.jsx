import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_API } from "../../utils/api"; // ✅ use AUTH_API
import "../../styles/changePassword.css";

function EmployeeChangePassword() {
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    // 1️⃣ Basic validation
    if (!oldPassword || !newPassword || !confirmPassword) {
      alert("All fields are required");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("New passwords do not match");
      return;
    }

    setLoading(true);

    try {
      // ✅ Use AUTH_API
      const { data } = await AUTH_API.put("/auth/change-password", {
        oldPassword,
        newPassword,
      });

      alert(data.message || "Password changed successfully");

      // 2️⃣ Force logout after successful change
      localStorage.removeItem("authToken");
      navigate("/login");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to change password");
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
          <button className="cancel-btn" onClick={() => navigate(-1)}>
            Cancel
          </button>

          <button
            className="save-btn"
            onClick={handleChangePassword}
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmployeeChangePassword;
