export default function ActivityFeed({ activities }) {
  return (
    <div className="activity-feed">
      <h3>Recent Activity</h3>
      {activities.length === 0 && <p className="empty">No activity yet</p>}
      <ul>
        {activities.map((a) => (
          <li key={a._id}>
            <span>{a.message}</span>
            <span className="activity-time">
              {new Date(a.timestamp).toLocaleTimeString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
