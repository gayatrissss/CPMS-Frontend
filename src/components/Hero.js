import { useNavigate } from "react-router-dom";
import "../styles/home.css";
import Navbar from "./Navbar";


function Hero() {
  const navigate = useNavigate();

  return (
    <>
   
 <Navbar /> {/* ✅ GLOBAL */}
      <section className="hero-section hero-stats hero-bg-animated">
        <div className="container min-vh-100 d-flex align-items-center justify-content-center">
          <div className="hero-glass">
            <div className="row align-items-center">
              
              {/* LEFT CARD – TEAM PROJECT STATUS */}
              <div className="col-md-3 d-none d-md-flex justify-content-center">
                <div className="floating-card stat-card">
                  <h6>Team Project Status</h6>

                  <div className="pie-row">
                    <div className="hero-pie-chart"></div>

                    <ul className="hero-chart-legend">
                      <li><span className="hero-dot active"></span> Active</li>
                      <li><span className="hero-dot progress"></span> In Progress</li>
                      <li><span className="hero-dot completed"></span> Completed</li>
                      <li><span className="hero-dot hold"></span> On Hold</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* CENTER CONTENT */}
              <div className="col-md-6 text-center hero-center">
                <h1 className="hero-title">
                  Chemito Project <br />
                  Management Software <br />
                  Built for <span>You</span>
                </h1>

                <p className="hero-subtitle">
                  Plan projects, track progress, and collaborate seamlessly
                  across teams with a modern management system.
                </p>

                <div className="hero-actions">
                  <button
                    className="hero-btn primary"
                    onClick={() => navigate("/admin-login")}
                  >
                    Admin Login
                  </button>

                  <button
                    className="hero-btn secondary"
                    onClick={() => navigate("/login")}
                  >
                    Manager / Employee Login
                  </button>

                  {/* ✅ ABOUT US ADDED (SAFE) */}
                  
                </div>

                <div className="hero-features">
                  ✔ Plan Projects &nbsp; ✔ Track Work &nbsp; ✔ Collaborate
                </div>
              </div>

              {/* RIGHT CARD – TASK PROGRESS */}
              <div className="col-md-3 d-none d-md-flex justify-content-center">
                <div className="floating-card stat-card right">
                  <h6>Task Progress</h6>

                  <div className="progress-ring">
                    <svg width="90" height="90">
                      <circle cx="45" cy="45" r="38" className="bg" />
                      <circle cx="45" cy="45" r="38" className="progress" />
                    </svg>
                    <span>21%</span>
                  </div>

                  <p className="task-meta">
                    <br />
                    <span className="delay">2 days behind</span>
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Hero;
