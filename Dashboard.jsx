import { averageRating } from "../storage";

// Dashboard & analytics for creators (their own data) and admin (all data)
export default function Dashboard({ db, user }) {
  const podcasts = user.role === "admin" ? db.podcasts : db.podcasts.filter((p) => p.ownerId === user.id);
  const podcastIds = podcasts.map((p) => p.id);
  const episodes = db.episodes.filter((e) => podcastIds.includes(e.podcastId));

  const totalPlays = episodes.reduce((sum, e) => sum + e.plays, 0);
  const subscribers = db.subs.filter((s) => podcastIds.includes(s.podcastId)).length;
  const comments = db.comments.filter((c) => episodes.some((e) => e.id === c.episodeId)).length;

  const ratedEpisodes = episodes.filter((e) => averageRating(db, e.id) > 0);
  const overallRating = ratedEpisodes.length
    ? ratedEpisodes.reduce((sum, e) => sum + averageRating(db, e.id), 0) / ratedEpisodes.length
    : 0;

  const stats = [
    ["Podcasts", podcasts.length],
    ["Episodes", episodes.length],
    ["Total plays", totalPlays],
    ["Subscribers", subscribers],
    ["Comments", comments],
    ["Average rating", overallRating ? overallRating.toFixed(1) : "-"],
  ];

  // Bar chart: the bar with most plays is 100% wide, others are relative to it
  const maxPlays = Math.max(1, ...episodes.map((e) => e.plays));
  const topEpisodes = [...episodes].sort((a, b) => b.plays - a.plays).slice(0, 6);

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="grid stats">
        {stats.map(([label, value]) => (
          <div key={label} className="card stat">
            <b>{value}</b>
            <small className="muted">{label}</small>
          </div>
        ))}
      </div>

      {user.role === "admin" && <p className="muted">Registered users on the platform: {db.users.length}</p>}

      <h3>Plays per episode</h3>
      {topEpisodes.length === 0 && <p className="muted">Publish an episode to see analytics here.</p>}
      {topEpisodes.map((ep) => (
        <div key={ep.id} className="bar-row">
          <span>{ep.title}</span>
          <div className="bar-track"><div className="bar" style={{ width: `${(ep.plays / maxPlays) * 100}%` }} /></div>
          <b>{ep.plays}</b>
        </div>
      ))}
    </div>
  );
}
