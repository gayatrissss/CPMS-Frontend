import { useState, useEffect } from "react";
import { API } from "../../../utils/api";

import "./auditLogs.css";

const ITEMS_PER_PAGE = 15;

function LoginLogs() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  /* =========================
     LOAD TODAY'S LOGIN LOGS
     FROM BACKEND
  ========================= */
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await API.get("/audit-logs"); // <-- using API instance

        const data = res.data;

        // Today's date (YYYY-MM-DD)
        const today = new Date().toLocaleDateString("en-CA");

        const todaysLogs = data.filter((log) => {
          if (!log.date) return false;
          const logDate = new Date(log.date).toLocaleDateString("en-CA");
          return logDate === today;
        });

        setAuditLogs(todaysLogs);
      } catch (error) {
        console.error("LOGIN LOG FETCH ERROR:", error);
      }
    };

    fetchLogs();
  }, []);

  const totalPages = Math.ceil(auditLogs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentLogs = auditLogs.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  /* =========================
     FORMAT DATE & TIME
  ========================= */
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div className="audit-container">
      <h1>Login Audit Logs (Today)</h1>

      {/* TABLE */}
      <table className="audit-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Action</th>
            <th>Date & Time</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {currentLogs.length === 0 ? (
            <tr>
              <td colSpan="4" className="no-data">
                No login activity today
              </td>
            </tr>
          ) : (
            currentLogs.map((log) => (
              <tr key={log.id}>
                <td>{log.user}</td>
                <td>{log.action}</td>
                <td>{formatDateTime(log.date)}</td>
                <td>
                  <span
                    className={
                      log.status === "Success"
                        ? "status success"
                        : "status failed"
                    }
                  >
                    {log.status}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* PAGINATION */}
      {auditLogs.length > ITEMS_PER_PAGE && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Prev
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default LoginLogs;
