import React from "react";
import TaskCard from "./TaskCard";
import { Task, TaskStatus } from "../types";

interface TaskListProps {
  tasks: Task[];
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
}

interface ColumnConfig {
  key: TaskStatus;
  label: string;
}

const COLUMNS: ColumnConfig[] = [
  { key: "todo", label: "To Do" },
  { key: "in-progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

export default function TaskList({ tasks, onStatusChange }: TaskListProps) {
  return (
    <div className="task-columns">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        return (
          <div key={col.key} className="task-column">
            <h4>
              {col.label}
              <span>{colTasks.length}</span>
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
