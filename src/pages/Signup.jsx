import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../utils/api"; // ✅ centralized API
import "../styles/signup.css";

function Signup() {
  const navigate = useNavigate();

  const [emailOrMobile, setEmailOrMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  /* ================= HANDLE SIGNUP ================= */
  const handleSignup = async () => {
    if (!emailOrMobile.trim()) {
      alert("Please enter your registered email or mobile.");
      return;
    }

    if (!password || !confirmPassword) {
      alert("Please enter password and confirm it.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await API.post("/auth/signup", {
        identifier: emailOrMobile.trim(),
        password,
      });

      alert(res.data.message || "Signup successful!");
      navigate("/login");
    } catch (err) {
      console.error("SIGNUP ERROR:", err.response?.data || err);
      alert(err.response?.data?.message || "Server error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-container">
        <h2>Sign Up</h2>

        <div className="signup-step">
          <label>Email or Mobile No:</label>
          <input
            type="text"
            value={emailOrMobile}
            onChange={(e) => setEmailOrMobile(e.target.value)}
            placeholder="Enter your registered email or mobile"
          />

          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <label>Confirm Password:</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <div className="signup-buttons">
            <button
              className="btn create-btn"
              onClick={handleSignup}
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Password"}
            </button>
            <button
              className="btn cancel-btn"
              onClick={() => navigate("/")}
              disabled={loading}
            >
              Back
            </button>
          </div>

          <div
            style={{
              marginTop: "18px",
              textAlign: "center",
              fontSize: "14px",
              color: "#555",
            }}
          >
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              style={{
                color: "#007bff",
                cursor: "pointer",
                fontWeight: "600",
                textDecoration: "underline",
              }}
            >
              Login
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
