import TaskCard from "./TaskCard.jsx";

const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in-progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

export default function TaskList({ tasks, onStatusChange }) {
  return (
    <div className="task-columns">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        return (
          <div key={col.key} className="task-column">
            <h4>
              {col.label} ({colTasks.length})
            </h4>
            {colTasks.map((task) => (
              <TaskCard key={task._id} task={task} onStatusChange={onStatusChange} />
            ))}
            {colTasks.length === 0 && <p className="empty">No tasks</p>}
          </div>
        );
      })}
    </div>
  );
}
