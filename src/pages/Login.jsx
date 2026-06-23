import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_API } from "../utils/api"; // ✅ Use centralized API
import "../styles/login.css";

function Login() {
  const navigate = useNavigate();

  const [emailOrMobile, setEmailOrMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!emailOrMobile || !password) {
      alert("Please enter email/mobile and password");
      return;
    }

    setLoading(true);

    try {
      const res = await AUTH_API.post("/auth/login", {
        identifier: emailOrMobile.trim(), // required by backend
        password,
      });

      const data = res.data;

      // Clear old storage
      localStorage.clear();

      // Save logged in user, token, and role
      localStorage.setItem("loggedInUser", JSON.stringify(data.user));
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("role", data.user.role); // ✅ consistent with other logins

      // Redirect based on role
      if (data.user.role === "manager") {
        navigate("/manager-dashboard");
      } else if (data.user.role === "employee") {
        navigate("/employee-dashboard");
      } else {
        alert("Invalid role. Contact admin.");
      }

    } catch (err) {
      console.error("LOGIN ERROR:", err.response?.data || err);
      alert(err.response?.data?.message || "Server error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h2>Login</h2>

        <label>Email or Mobile No:</label>
        <input
          type="text"
          value={emailOrMobile}
          onChange={(e) => setEmailOrMobile(e.target.value)}
          placeholder="Email or Mobile"
        />

        <label>Password:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
        />

        <button
          className="btn login-btn"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <button
          type="button"
          className="btn login-btn"
          onClick={() => navigate("/")}
          disabled={loading}
        >
          Cancel
        </button>

        <p className="signup-link">
          Don't have an account?{" "}
          <span onClick={() => navigate("/signup")} className="link">
            Sign Up
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;
