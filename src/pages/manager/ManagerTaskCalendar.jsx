import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useNavigate } from "react-router-dom";

import { AUTH_API as API } from "../../utils/api";

import "../../styles/TaskCalendar.css";

export default function TaskCalendarPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [viewMode, setViewMode] = useState("task");
const [dailyStatusEvents, setDailyStatusEvents] = useState([]);
const [selectedDailyStatus, setSelectedDailyStatus] = useState(null);
const attachmentLink = (filename) => filename ? `${API.defaults.baseURL}/uploads/daily-status/${filename}` : "";
 useEffect(() => {
  loadCalendar();
  loadDailyStatusCalendar();
}, []);

  const loadCalendar = async () => {
    try {
     const { data } = await API.get(
    "/tasks/manager-calendar"
);

      const formatted = data.map((task) => ({
        id: task.id,
        title: task.title,
        date:
          task.start_date ||
          task.due_date,

        extendedProps: {
          employee: task.employee_name,
          project: task.project_title,
          progress: task.progress || 0,
          status: task.status,
          priority: task.priority,
          due_date: task.due_date,
        },
      }));

      setEvents(formatted);
    } catch (err) {
      console.error(err);
    }
  };
const loadDailyStatusCalendar = async () => {
  try {
   const { data } = await API.get(
    "/daily-status/manager-calendar"
);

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
  const getStatusClass = (status) => {
    const s = status?.toLowerCase();

    if (s === "completed")
      return "event-completed";

    if (
      s === "in-progress" ||
      s === "in progress"
    )
      return "event-progress";

    return "event-todo";
  };

  return (
    <div className="calendar-page">

      <div className="calendar-header">
        <div className="calendar-toggle">
  <button
    className={viewMode === "task" ? "active" : ""}
    onClick={() => setViewMode("task")}
  >
    Task Calendar
  </button>

  <button
    className={viewMode === "daily" ? "active" : ""}
    onClick={() => setViewMode("daily")}
  >
    Daily Status Calendar
  </button>
</div>

        <div className="calendar-legend">
          <span className="todo"></span> Todo
          <span className="progress"></span> In Progress
          <span className="completed"></span> Completed
        </div>
      </div>

      <div className="calendar-card">

        <FullCalendar
  plugins={[dayGridPlugin, interactionPlugin]}
  initialView="dayGridMonth"
  height="auto"
  dayMaxEvents={4}
  events={
    viewMode === "task"
      ? events
      : dailyStatusEvents
  }
  eventClick={(info) => {


    if (viewMode === "task") {

      setSelectedTask({
        id: info.event.id,
        ...info.event.extendedProps,
        title: info.event.title,
      });

    } else {

      setSelectedDailyStatus({
        ...info.event.extendedProps,
        title: info.event.title,
      });

    }
    
  }}
  eventContent={(eventInfo) => {

  if (viewMode === "daily") {
    return (
      <div className="task-chip">
        {eventInfo.event.title}
      </div>
    );
  }

  const status =
    eventInfo.event.extendedProps.status;

  return (
    <div
      className={`task-chip ${getStatusClass(status)}`}
    >
      {eventInfo.event.title}
    </div>
  );
}}
/>

      </div>

      {viewMode === "task" &&
 selectedTask && (
        <div
          className="task-modal-overlay"
          onClick={() =>
            setSelectedTask(null)
          }
        >
          <div
            className="task-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <h3>
              {selectedTask.title}
            </h3>

            <div className="task-row">
              <strong>Employee:</strong>
              <span>
                {selectedTask.employee ||
                  "-"}
              </span>
            </div>

            <div className="task-row">
              <strong>Project:</strong>
              <span>
                {selectedTask.project ||
                  "-"}
              </span>
            </div>

            <div className="task-row">
              <strong>Status:</strong>
              <span>
                {selectedTask.status}
              </span>
            </div>
            <div className="task-row">
              <strong>Priority:</strong>
              <span>
                {selectedTask.priority || "-"}
              </span>
            </div>
            <div className="task-row">
              <strong>Due Date:</strong>
              <span>
                {selectedTask.due_date
                  ? new Date(
                      selectedTask.due_date
                    ).toLocaleDateString()
                  : "-"}
              </span>
            </div>

            <div className="progress-section">

              <div className="progress-label">
                Progress
                <span>
                  {selectedTask.progress}%
                </span>
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${selectedTask.progress}%`,
                  }}
                />
              </div>

            </div>
            <button
  className="chat-btn"
  onClick={() =>
    navigate(`/tasks/${selectedTask.id}/discussion`)
  }
>
  💬 Open Discussion
</button>
            <button
              className="close-btn"
              onClick={() =>
                setSelectedTask(null)
              }
            >
              Close
            </button>
          </div>
        </div>
      )}
    {viewMode === "daily" &&
  selectedDailyStatus && (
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