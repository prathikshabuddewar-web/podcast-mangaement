import { isLive } from "../storage";
import MediaPlayer from "./MediaPlayer";

// Subscription & feed management: latest episodes of subscribed podcasts + email inbox
export default function Feed({ db, user }) {
  const subscribedIds = db.subs.filter((s) => s.userId === user.id).map((s) => s.podcastId);

  const feed = db.episodes
    .filter((e) => subscribedIds.includes(e.podcastId) && isLive(e))
    .sort((a, b) => new Date(b.publishAt) - new Date(a.publishAt));

  const myEmails = db.emails.filter((m) => m.to === user.email).reverse();

  return (
    <div>
      <h2>My feed</h2>
      {subscribedIds.length === 0 && <p className="muted">You have not subscribed to anything yet. Open Discover and subscribe to a podcast.</p>}
      {feed.map((ep) => {
        const podcast = db.podcasts.find((p) => p.id === ep.podcastId);
        return (
          <div key={ep.id} className="card">
            <small className="muted">{podcast?.title} · {new Date(ep.publishAt).toLocaleDateString()}</small>
            <h3>{ep.title}</h3>
            <p>{ep.description}</p>
            <MediaPlayer src={ep.audio} />
          </div>
        );
      })}

      <h2>Email notifications</h2>
      {myEmails.length === 0 && <p className="muted">No notifications yet.</p>}
      {myEmails.map((m) => (
        <div key={m.id} className="card">{m.subject}<br /><small className="muted">{new Date(m.date).toLocaleString()}</small></div>
      ))}
    </div>
  );
}
