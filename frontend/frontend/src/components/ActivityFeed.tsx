import React from "react";
import { Activity } from "../types";
import { Activity as ActivityIcon, Clock } from "lucide-react";

interface ActivityFeedProps {
  activities: Activity[];
}

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <div className="activity-feed">
      <h3>
        <ActivityIcon size={18} className="text-primary" />
        Recent Activity
      </h3>
      {activities.length === 0 && <p className="empty">No activity yet</p>}
      <ul>
        {activities.map((a) => (
          <li key={a._id}>
            <span className="activity-msg">{a.message}</span>
            <span className="activity-time">
              <Clock size={12} />
              {new Date(a.timestamp).toLocaleTimeString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
