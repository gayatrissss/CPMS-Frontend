import { useEffect, useState } from "react";
import { AUTH_API } from "../../utils/api";
import "../../styles/dailyStatusView.css";

function DailyStatusList() {
  const [statuses, setStatuses] = useState([]);
  const [latestStatus, setLatestStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const attachmentLink = (filename) => filename ? `${AUTH_API.defaults.baseURL}/uploads/daily-status/${filename}` : "";
  const user = JSON.parse(localStorage.getItem("loggedInUser"));

  useEffect(() => {
    if (user) loadData();
    // eslint-disable-next-line
  }, []);

  /* =========================
     FETCH DAILY STATUS
  ========================= */
  const loadData = async () => {
    try {
      setLoading(true);
      const { data } = await AUTH_API.get(`/daily-status/user/${user.id}`);
      const allStatuses = Array.isArray(data) ? data : [];

      // Track latest status per task
      const latestByTask = {};
      allStatuses.forEach((s) => {
        if (
          !latestByTask[s.task_id] ||
          new Date(s.created_at) > new Date(latestByTask[s.task_id].created_at)
        ) {
          latestByTask[s.task_id] = s;
        }
      });

      setStatuses(allStatuses);
      setLatestStatus(latestByTask);
    } catch (err) {
      console.error("Failed to fetch daily status:", err);
      setStatuses([]);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     STATUS GRAPH DATA
  ========================= */
  const statusCount = { todo: 0, "in-progress": 0, completed: 0 };

  statuses.forEach((s) => {
    if (s.status && statusCount[s.status] !== undefined) {
      statusCount[s.status]++;
    }
  });

  if (loading) return <p>Loading daily status...</p>;

  return (
    <div className="daily-view-page">
      <h2>📊 My Daily Status</h2>

      <div className="table-card">
        <table>
          <thead>
  <tr>
    <th>Sr. No.</th>
    <th>Date</th>
    <th>Task</th>
    <th>Status</th>
    <th>Description</th>
    <th>Attachment</th>
    <th>Hours</th>
  </tr>
</thead>

          <tbody>
  {statuses.length === 0 ? (
    <tr>
      <td colSpan="7" className="empty">
        No daily status added yet
      </td>
    </tr>
  ) : (
    statuses.map((s, index) => (
      <tr
        key={s.id}
        className={
          latestStatus[s.task_id]?.id === s.id
            ? "latest-row"
            : ""
        }
      >
        <td data-label="Sr. No.">{index + 1}</td>

        <td data-label="Date">{s.display_date}</td>

        <td data-label="Task">{s.task_title}</td>

        <td data-label="Status">
          <span className={`status ${s.status}`}>
            {s.status}
          </span>
        </td>

        <td data-label="Description">
          {s.work_description}
        </td>

        <td data-label="Attachment">
          {s.attachment ? (
            <a
              href={attachmentLink(s.attachment)}
              target="_blank"
              rel="noopener noreferrer"
              className="attachment-link"
            >
              📎 View File
            </a>
          ) : (
            "-"
          )}
        </td>

        <td data-label="Hours">
          {s.work_hours || "-"}
        </td>
      </tr>
    ))
  )}
</tbody>
        </table>
      </div>
    </div>
  );
}

export default DailyStatusList;