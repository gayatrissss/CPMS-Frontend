import { useEffect, useState,useCallback ,useRef} from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_API as API } from "../utils/api";
import "../styles/taskDiscussion.css";

export default function TaskDiscussionPage({ taskId }) {
    const navigate = useNavigate();

const bottomRef = useRef();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
const [taskInfo, setTaskInfo] = useState(null);
const [selectedFile, setSelectedFile] = useState(null);
  const currentUser =
  JSON.parse(localStorage.getItem("user")) ||
  JSON.parse(localStorage.getItem("loggedInUser"));

const currentUserId = currentUser?.id;
const attachmentLink = (filename) =>
  filename
    ? `${API.defaults.baseURL}/uploads/task-discussion/${filename}`
    : "";
useEffect(() => {
  bottomRef.current?.scrollIntoView({
    behavior: "smooth",
  });
}, [comments]);
  // 🔹 Fetch comments
 const fetchComments = useCallback(async (silent = true) => {
  try {
    const res = await API.get(`/tasks/${taskId}/comments`);

    setComments((prev) => {
      // avoid unnecessary re-render flicker
      const newData = res.data;

      if (JSON.stringify(prev) === JSON.stringify(newData)) {
        return prev;
      }

      return newData;
    });
  } catch (err) {
    console.error(err);
  }
}, [taskId]);
const markSeen = useCallback(async () => {
  try {
    await API.put(`/tasks/${taskId}/seen`);
  } catch (err) {
    console.error(err);
  }
}, [taskId]);
const fetchTaskInfo = useCallback(async () => {
  try {
    const res = await API.get(`/tasks/${taskId}/details`);
    setTaskInfo(res.data);
  } catch (err) {
    console.error(err);
  }
}, [taskId]);
  // 🔹 Add comment
 const handleSend = async () => {
  if (!newComment.trim() && !selectedFile) return;

  try {
    const formData = new FormData();

    formData.append("comment", newComment);

    if (selectedFile) {
      formData.append("attachment", selectedFile);
    }

    await API.post(
      `/tasks/${taskId}/comments`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    setNewComment("");
    setSelectedFile(null);

    fetchComments();

  } catch (err) {
    console.error(err);
  }
};

useEffect(() => {
  if (!taskId) return;

  fetchComments(false);
  fetchTaskInfo();
  markSeen();

  const interval = setInterval(() => {
    fetchComments(true);
    markSeen();
  }, 3000);

  return () => clearInterval(interval);
}, [taskId, fetchComments, fetchTaskInfo, markSeen]);
const deleteMessage = async (commentId) => {
  const confirmDelete = window.confirm(
    "Delete this message?"
  );

  if (!confirmDelete) return;

  try {
    await API.delete(`/tasks/comments/${commentId}`);

    fetchComments();

  } catch (err) {
    console.error(err);
  }
};

  return (

    <div className="discussion-layout">

  <div className="discussion-sidebar">

  <div className="task-info-card">
    <h4>Task Details</h4>

    <div className="task-title">
      {taskInfo?.title}
    </div>

    <div className="task-meta">
      Status: {taskInfo?.status}
    </div>

    <div className="task-meta">
      Priority: {taskInfo?.priority}
    </div>

   <div className="task-meta">
  Due Date:{" "}
  {taskInfo?.due_date
    ? new Date(taskInfo.due_date).toLocaleDateString("en-GB")
    : "N/A"}
</div>
  </div>

  <div className="participants-card">
    <h4>Participants</h4>

    {taskInfo?.participants?.map((user) => (
  <div
    className="participant"
    key={user.id}
  >
    <div>
      <div className="participant-name">
        {user.name}
      </div>

      <div className="participant-role">
        {user.role}
      </div>
    </div>
  </div>
))}
  </div>

</div>
   <div className="discussion-container">

  <div className="discussion-header">
    <button
    className="back-btn"
    onClick={() => navigate(-1)}
  >
    ←
  </button>
 <div className="header-info">
    <h3>💬 Task Discussion</h3>
    <span>{comments.length} Messages</span>
  </div>
    
  </div>

 <div className="discussion-box">
  {comments.map((c) => {
    const isMine = Number(c.user_id) === Number(currentUserId);

    return (
      <div
        key={c.id}
        className={`chat-row ${isMine ? "mine" : "other"}`}
      >
        <div className="chat-bubble">

  {isMine && !c.is_deleted && (
    <button
      className="delete-message-btn"
      onClick={() => deleteMessage(c.id)}
    >
      🗑
    </button>
  )}

          {!isMine && (
            <div className="chat-user">
              {c.name}
            </div>
          )}

          {c.is_deleted ? (

  <div className="deleted-message">
    🚫 This message was deleted
  </div>

) : (

  <>
    <div className="chat-text">
      {c.comment}
    </div>

    {c.attachment && (

      <div className="chat-attachment">

        {/\.(jpg|jpeg|png|gif|webp)$/i.test(c.attachment) ? (

          <img
            src={attachmentLink(c.attachment)}
            alt=""
            className="chat-image"
          />

        ) : /\.(mp4|webm|mov|avi)$/i.test(c.attachment) ? (

          <video controls className="chat-video">
            <source
              src={attachmentLink(c.attachment)}
            />
          </video>

        ) : (

          <a
            href={attachmentLink(c.attachment)}
            target="_blank"
            rel="noreferrer"
            className="chat-file"
          >
            📎 {c.attachment}
          </a>

        )}

      </div>

    )}

  </>

)}

          <div className="chat-footer">
            <span>
              {new Date(c.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>

            {isMine && (
  <span
    className={`seen-status ${
      c.is_seen ? "seen" : "unseen"
    }`}
  >
    {c.is_seen ? "✓✓" : "✓"}
  </span>
)}
          </div>

        </div>
      </div>
    );
  })}
  <div ref={bottomRef}></div>
</div>

  <div className="discussion-input">

  <label className="upload-btn">
    📎
    <input
      type="file"
      hidden
      accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.zip"
      onChange={(e) =>
        setSelectedFile(e.target.files[0])
      }
    />
  </label>

  <input
    type="text"
    value={newComment}
    onChange={(e) =>
      setNewComment(e.target.value)
    }
    placeholder="Write a message..."
    onKeyDown={(e) => {
      if (e.key === "Enter") handleSend();
    }}
  />

  <button onClick={handleSend}>
    Send
  </button>

</div>

{selectedFile && (
  <div className="selected-file-preview">
    📎 {selectedFile.name}
  </div>
)}

</div>
</div>
  );
}