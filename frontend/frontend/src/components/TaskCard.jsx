import { useEffect, useState } from "react";

const STATUSES = ["todo", "in-progress", "done"];

export default function TaskCard({ task, onStatusChange }) {
  const [pendingStatus, setPendingStatus] = useState(task.status);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setPendingStatus(task.status);
  }, [task.status]);

  const dirty = pendingStatus !== task.status;

  async function handleUpdateClick() {
    setUpdating(true);
    try {
      await onStatusChange(task._id, pendingStatus);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className={`task-card status-${task.status}`}>
      <div className="task-card-header">
        <strong>{task.title}</strong>
      </div>
      {task.description && <p>{task.description}</p>}
      {task.tags?.length > 0 && (
        <div className="task-tags">
          {task.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      )}
      <div className="task-status-row">
        <select value={pendingStatus} onChange={(e) => setPendingStatus(e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="update-btn"
          disabled={!dirty || updating}
          onClick={handleUpdateClick}
        >
          {updating ? "Updating..." : "Update"}
        </button>
      </div>
    </div>
  );
}
