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

  useEffect(() => {
    loadCalendar();
  }, []);

  const loadCalendar = async () => {
  try {
    const { data } = await API.get(
      "/tasks/my-calendar"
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
        <h2>📅 Task Calendar</h2>

        <div className="calendar-legend">
          <span className="todo"></span> Todo
          <span className="progress"></span> In Progress
          <span className="completed"></span> Completed
        </div>
      </div>

      <div className="calendar-card">

        <FullCalendar
          plugins={[
            dayGridPlugin,
            interactionPlugin,
          ]}
          initialView="dayGridMonth"
          height="auto"
          dayMaxEvents={4}
          events={events}
          eventClick={(info) =>
            setSelectedTask({
              id: info.event.id,
              ...info.event.extendedProps,
              title: info.event.title,
            })
          }
          eventContent={(eventInfo) => {
            const status =
              eventInfo.event.extendedProps
                .status;

            return (
              <div
                className={`task-chip ${getStatusClass(
                  status
                )}`}
              >
                {eventInfo.event.title}
              </div>
            );
          }}
        />

      </div>

      {selectedTask && (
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
    </div>
  );
}