import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useNavigate } from "react-router-dom";

import { AUTH_API as API } from "../../utils/api";

import "../../styles/TaskCalendar.css";

export default function TaskCalendarPage() {
  const navigate = useNavigate();
const [dailyStatusEvents, setDailyStatusEvents] = useState([]);
const [selectedDailyStatus, setSelectedDailyStatus] = useState(null);
const attachmentLink = (filename) => filename ? `${API.defaults.baseURL}/uploads/daily-status/${filename}` : "";
 useEffect(() => {
  loadDailyStatusCalendar();
}, []);

const loadDailyStatusCalendar = async () => {
  try {
    const { data } = await API.get("/daily-status/calendar");

    const formatted = data.map((item) => ({
  id: `${item.date}-${item.employee_name}`,
  title: item.employee_name,
  date: item.date,

  extendedProps: {
    employee: item.employee_name,
    entries: item.entries,
  },
}));

    setDailyStatusEvents(formatted);
  } catch (err) {
    console.error(err);
  }
};

  return (
    <div className="calendar-page">

      <div className="calendar-header">
         <button className="btn btn-back" onClick={() => navigate(-1)}>
            ⬅ Back
          </button>

      </div>

      <div className="calendar-card">

        <FullCalendar
  plugins={[dayGridPlugin, interactionPlugin]}
  initialView="dayGridMonth"
  height="auto"
  dayMaxEvents={4}
  events={dailyStatusEvents}
  eventClick={(info) => {
    setSelectedDailyStatus({
      ...info.event.extendedProps,
      title: info.event.title,
    });
  }}
  eventContent={(eventInfo) => (
    <div className="task-chip">
      {eventInfo.event.title}
    </div>
  )}
/>

      </div>

    {selectedDailyStatus && (
    <div
      className="task-modal-overlay"
      onClick={() =>
        setSelectedDailyStatus(null)
      }
    >
      <div
        className="task-modal"
        onClick={(e) =>
          e.stopPropagation()
        }
      >
        <h3>
          {selectedDailyStatus.employee}
        </h3>

        {selectedDailyStatus.entries?.map(
          (entry, index) => (
            <div
              key={index}
              style={{
                marginBottom: "15px",
                paddingBottom: "10px",
                borderBottom:
                  "1px solid #ddd",
              }}
            >
              <div className="task-row">
                <strong>Task:</strong>
                <span>
                  {entry.task_title}
                </span>
              </div>
      

              <div className="task-row">
                <strong>Status:</strong>
                <span>
                  {entry.status}
                </span>
              </div>

              <div className="task-row">
                <strong>Hours:</strong>
                <span>
                  {entry.hours}
                </span>
              </div>

              <div className="task-row">
                <strong>Description:</strong>
                <span>
                  {entry.description}
                </span>
              </div>
             <div className="task-row">
  <strong>Attachment:</strong>

  <span>
    {entry.attachment ? (
      <a
        href={attachmentLink(entry.attachment)}
        target="_blank"
        rel="noopener noreferrer"
        className="attachment-link"
      >
        📎 View Attachment
      </a>
    ) : (
      "-"
    )}
  </span>
</div>
        <button
  className="chat-btn"
  onClick={() =>
    navigate(`/tasks/${entry.task_id}/discussion`)
  }
>
  💬 Open Discussion
</button>
            </div>
          )
        )}

        <button
          className="close-btn"
          onClick={() =>
            setSelectedDailyStatus(null)
          }
        >
          Close
        </button>
      </div>
    </div>
)}
    </div>
  );
}