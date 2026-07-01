"use client";

import { useEffect, useState } from "react";
import ActivityFeed from "../components/ActivityFeed";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import {
  createTask,
  getActivities,
  getStats,
  getTasks,
  updateTaskStatus,
} from "../lib/api";
import { socket } from "../lib/socket";
import { Activity, Task, TaskStats, TaskStatus } from "../types";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  const fetchStats = async () => {
    try {
      const statsData = await getStats();
      setStats(statsData);
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  };

  useEffect(() => {
    // Initial fetch of tasks, activities, and stats
    Promise.all([getTasks(), getActivities(), getStats()])
      .then(([taskData, activityData, statsData]) => {
        setTasks(taskData);
        setActivities(activityData);
        setStats(statsData);
      })
      .catch((err) => {
        console.error("Failed to fetch dashboard data", err);
      })
      .finally(() => setLoading(false));

    // Handle WebSocket connection status
    setConnected(socket.connected);

    function onConnect() {
      setConnected(true);
    }

    function onDisconnect() {
      setConnected(false);
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  useEffect(() => {
    function handleTaskCreated(task: Task) {
      setTasks((prev) =>
        prev.some((t) => t._id === task._id) ? prev : [task, ...prev],
      );
      fetchStats();
    }

    function handleTaskUpdated(updatedTask: Task) {
      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)),
      );
      fetchStats();
    }

    function handleActivityCreated(activity: Activity) {
      setActivities((prev) =>
        prev.some((a) => a._id === activity._id)
          ? prev
          : [activity, ...prev].slice(0, 15),
      );
    }

    socket.on("taskCreated", handleTaskCreated);
    socket.on("taskUpdated", handleTaskUpdated);
    socket.on("activityCreated", handleActivityCreated);

    return () => {
      socket.off("taskCreated", handleTaskCreated);
      socket.off("taskUpdated", handleTaskUpdated);
      socket.off("activityCreated", handleActivityCreated);
    };
  }, []);

  async function handleCreate(taskData: {
    title: string;
    description: string;
    tags: string[];
  }) {
    const created = await createTask(taskData);
    setTasks((prev) =>
      prev.some((t) => t._id === created._id) ? prev : [created, ...prev],
    );
    fetchStats();
  }

  async function handleStatusChange(id: string, status: TaskStatus) {
    const updated = await updateTaskStatus(id, status);
    setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    fetchStats();
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading Task Workspace...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h1>Task Manager</h1>
        <div className="status-badge-container">
          <span
            className={`status-dot ${connected ? "connected" : "disconnected"}`}
          />
          {connected ? "Live Connected" : "Reconnecting..."}
        </div>
      </header>

      {/* Stats Bar */}
      <section className="stats-bar">
        <div className="stat-card">
          <span className="stat-title">Total Tasks</span>
          <span className="stat-value">{stats?.totalTasks || 0}</span>
          <span className="stat-sub">Overall created tasks</span>
        </div>
        <div className="stat-card stat-todo">
          <span className="stat-title">To Do</span>
          <span className="stat-value">{stats?.countByStatus?.todo || 0}</span>
          <span className="stat-sub">Awaiting action</span>
        </div>
        <div className="stat-card stat-inprogress">
          <span className="stat-title">In Progress</span>
          <span className="stat-value">
            {stats?.countByStatus?.["in-progress"] || 0}
          </span>
          <span className="stat-sub">Currently working</span>
        </div>
        <div className="stat-card stat-done">
          <span className="stat-title">Completed</span>
          <span className="stat-value">{stats?.countByStatus?.done || 0}</span>
          <span className="stat-sub">Finished tasks</span>
        </div>
        <div className="stat-card">
          <span className="stat-title">Top Active Tag</span>
          <span
            className="stat-value"
            style={{
              fontSize:
                stats?.mostCommonTag && stats.mostCommonTag.length > 8
                  ? "20px"
                  : "28px",
            }}
          >
            {stats?.mostCommonTag || "None"}
          </span>
          <span className="stat-sub">Most frequently used</span>
        </div>
      </section>

      <div className="app-body">
        <aside>
          <TaskForm onCreate={handleCreate} />
          <ActivityFeed activities={activities} />
        </aside>
        <main>
          <TaskList tasks={tasks} onStatusChange={handleStatusChange} />
        </main>
      </div>
    </div>
  );
}
