import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import logo from "../assets/css/chemito-logo.png";
import { FaHome } from "react-icons/fa";

function Navbar() {
  const navigate = useNavigate();
  const { darkMode, toggleTheme } = useTheme();

  const [showFeatures, setShowFeatures] = useState(false);

  return (
    <nav
      className={`navbar navbar-expand-lg shadow-sm px-4 ${
        darkMode ? "navbar-dark bg-dark" : "navbar-light bg-white"
      }`}
    >
      {/* LOGO */}
      <span className="navbar-brand" onClick={() => navigate("/")}>
        <img src={logo} alt="Chemito Logo" height="40" />
      </span>

      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#nav"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="nav">
        <ul className="navbar-nav ms-auto gap-3 align-items-center">

         <li className="nav-item">
  <span
    className="nav-link"
    title="Home"
    style={{ cursor: "pointer", fontSize: "20px" }}
    onClick={() => navigate("/")}
  >
    <FaHome />
  </span>
</li>
        <li className="nav-item">

 <span
  className="nav-link"
  style={{ cursor: "pointer" }}
  onClick={() => navigate("/about")}
>
  About Us
</span>

</li>


          {/* FEATURES */}
<li
  className="nav-item hover-dropdown"
  onMouseEnter={() => setShowFeatures(true)}
  onMouseLeave={() => setShowFeatures(false)}
>
  <span className="nav-link">Features</span>
  {showFeatures && (
    <ul className="custom-dropdown">
      <li onClick={() => navigate("/features/task-management")}>Task Management</li>
    { /* <li onClick={() => navigate("/features/task-automation")}>Task Automation</li>*/}
      <li onClick={() => navigate("/features/time-tracking")}>Time Tracking</li>
      <li onClick={() => navigate("/features/charts-reports")}>Charts & Reports</li>
      <li onClick={() => navigate("/features/resource-planning")}>Resource Planning</li>
    </ul>
  )}
</li>


          {/* DARK MODE TOGGLE */}
          <li className="nav-item">
            <button
              className="btn btn-outline-secondary"
              onClick={toggleTheme}
            >
              {darkMode ? "☀ Light" : "🌙 Dark"}
            </button>
          </li>

          {/* GET STARTED */}
          <li>
            <button className="btn btn-danger px-4" onClick={() => navigate("/signup")}>
              Register
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;