import { useEffect, useState } from "react";
import { API } from "../../utils/api"; // ✅ central API

function TaskMaster() {
  const [statuses, setStatuses] = useState([]);
  const [priorities, setPriorities] = useState([]);

  const [newStatus, setNewStatus] = useState("");
  const [newPriority, setNewPriority] = useState("");

  /* ================= LOAD DATA ================= */
  const loadData = async () => {
    try {
      const [statusRes, priorityRes] = await Promise.all([
        API.get("/tasks/task-statuses"),
        API.get("/tasks/task-priorities"),
      ]);

      setStatuses(statusRes.data);
      setPriorities(priorityRes.data);
    } catch (err) {
      console.error(err.response?.data || err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ================= ADD STATUS ================= */
  const addStatus = async () => {
    if (!newStatus.trim()) return;

    try {
      await API.post("/tasks/task-status", {
        name: newStatus,
      });

      setNewStatus("");
      loadData();
    } catch (err) {
      console.error(err.response?.data || err);
    }
  };

  /* ================= ADD PRIORITY ================= */
  const addPriority = async () => {
    if (!newPriority.trim()) return;

    try {
      await API.post("/tasks/task-priority", {
        name: newPriority,
      });

      setNewPriority("");
      loadData();
    } catch (err) {
      console.error(err.response?.data || err);
    }
  };

  return (
    <div className="task-master-container">
      <h2 className="title">Task Master</h2>

      <div className="cards-wrapper">
        {/* ================= STATUS ================= */}
        <div className="card">
          <h3>Status</h3>

          <div className="input-row">
            <input
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              placeholder="Enter new status"
            />
            <button onClick={addStatus}>Add</button>
          </div>

          <ul className="list">
            {statuses.map((s, i) => (
              <li key={s.id} className="list-item">
  <span>{s.name}</span>

  <button
    className="delete-btn"
    onClick={async () => {
      try {
        await API.delete(`/tasks/task-status/${s.id}`);
        loadData();
      } catch (err) {
        console.error(err);
      }
    }}
  >
    🗑
  </button>
</li>
            ))}
          </ul>
        </div>

        {/* ================= PRIORITY ================= */}
        <div className="card">
          <h3>Priority</h3>

          <div className="input-row">
            <input
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              placeholder="Enter new priority"
            />
            <button onClick={addPriority}>Add</button>
          </div>

          <ul className="list">
            {priorities.map((p, i) => (
              <li key={p.id} className="list-item">
  <span>{p.name}</span>

  <button
    className="delete-btn"
    onClick={async () => {
      try {
        await API.delete(
          `/tasks/task-priority/${p.id}`
        );

        loadData();

      } catch (err) {
        console.error(err);
      }
    }}
  >
    🗑
  </button>
</li>
            ))}
          </ul>
        </div>
      </div>

      {/* SAME CSS */}
      <style>{`
        .task-master-container {
          padding: 24px;
          background: #f6f8fb;
          min-height: 100vh;
        }

        .title {
          font-size: 24px;
          font-weight: 600;
          margin-bottom: 20px;
          color: #333;
        }

        .cards-wrapper {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .card {
          background: #fff;
          padding: 20px;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }

        .card h3 {
          margin-bottom: 12px;
          color: #444;
        }

        .input-row {
          display: flex;
          gap: 10px;
          margin-bottom: 15px;
        }

        .input-row input {
          flex: 1;
          padding: 8px 10px;
          border: 1px solid #ccc;
          border-radius: 6px;
          outline: none;
          transition: 0.2s;
        }

        .input-row input:focus {
          border-color: #4a90e2;
        }

        .input-row button {
          padding: 8px 14px;
          border: none;
          border-radius: 6px;
          background: #4a90e2;
          color: #fff;
          cursor: pointer;
          transition: 0.2s;
        }

        .input-row button:hover {
          background: #357abd;
        }

        .list {
          list-style: none;
          padding: 0;
          margin: 0;
          max-height: 300px;
          overflow-y: auto;
        }

        .list li {
          padding: 8px 10px;
          border-bottom: 1px solid #eee;
          transition: 0.2s;
        }

        .list li:hover {
          background: #f1f5ff;
        }
       .list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-bottom: 1px solid #eee;
  transition: 0.2s;
  gap: 10px;
}

.list-item:hover {
  background: #f1f5ff;
}

.delete-btn {
  border: none;
  background: #ffe5e5;
  color: #d11a2a;
  cursor: pointer;
  font-size: 14px;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: 0.2s;
  flex-shrink: 0;
}

.delete-btn:hover {
  background: #ffccd5;
  transform: scale(1.08);
}
        @media (max-width: 768px) {
          .cards-wrapper {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default TaskMaster;