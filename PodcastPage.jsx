import { useState } from "react";
import { uid, isLive, averageRating } from "../storage";
import { downloadRSS } from "../rss";
import Cover from "./Cover";
import MediaPlayer from "./MediaPlayer";

// STEP 5 - One podcast: subscribe, play episodes, rate, comment, read show notes.
export default function PodcastPage({ podcast, db, update, user, onBack }) {
  const episodes = db.episodes
    .filter((e) => e.podcastId === podcast.id && isLive(e)) // scheduled episodes stay hidden
    .sort((a, b) => new Date(b.publishAt) - new Date(a.publishAt));

  const isSubscribed = db.subs.some((s) => s.userId === user.id && s.podcastId === podcast.id);

  const toggleSubscribe = () => {
    update((data) => {
      if (isSubscribed) {
        data.subs = data.subs.filter((s) => !(s.userId === user.id && s.podcastId === podcast.id));
      } else {
        data.subs.push({ userId: user.id, podcastId: podcast.id });
      }
    });
  };

  return (
    <div>
      <button className="link-btn" onClick={onBack}>Back to discover</button>
      <div className="podcast-head">
        <Cover podcast={podcast} big />
        <div>
          <h2>{podcast.title}</h2>
          <span className="tag">{podcast.category}</span>
          <p>{podcast.description}</p>
          <button className={isSubscribed ? "btn-light dark-text" : "btn"} onClick={toggleSubscribe}>
            {isSubscribed ? "Subscribed" : "Subscribe"}
          </button>
          <button className="btn-light dark-text" onClick={() => downloadRSS(podcast, episodes)}>Download RSS feed</button>
        </div>
      </div>

      {episodes.length === 0 && <p className="muted">No episodes are published yet.</p>}
      {episodes.map((ep) => (
        <EpisodeCard key={ep.id} episode={ep} db={db} update={update} user={user} />
      ))}
    </div>
  );
}

function EpisodeCard({ episode, db, update, user }) {
  const [text, setText] = useState("");
  const comments = db.comments.filter((c) => c.episodeId === episode.id);
  const myRating = db.ratings.find((r) => r.episodeId === episode.id && r.userId === user.id);
  const average = averageRating(db, episode.id);

  // Analytics: count a play every time the audio starts
  const handlePlay = () => {
    update((data) => {
      data.episodes.find((e) => e.id === episode.id).plays += 1;
    });
  };

  const handleRate = (value) => {
    update((data) => {
      data.ratings = data.ratings.filter((r) => !(r.episodeId === episode.id && r.userId === user.id));
      data.ratings.push({ episodeId: episode.id, userId: user.id, value: Number(value) });
    });
  };

  const handleComment = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    update((data) => {
      data.comments.push({ id: uid(), episodeId: episode.id, userName: user.name, text: text.trim(), date: new Date().toISOString() });
    });
    setText("");
  };

  return (
    <div className="card episode">
      <h3>{episode.title}</h3>
      <small className="muted">
        {new Date(episode.publishAt).toLocaleDateString()} · {episode.plays} plays ·
        {average ? ` rated ${average.toFixed(1)}/5` : " not rated yet"}
      </small>
      <p>{episode.description}</p>

      {episode.audio ? (
        <MediaPlayer src={episode.audio} onPlay={handlePlay} />
      ) : (
        <p className="muted">No media uploaded for this episode.</p>
      )}

      {episode.transcript && (
        <details>
          <summary>Show notes and transcript</summary>
          <p>{episode.transcript}</p>
        </details>
      )}

      <label className="inline">
        Your rating:
        <select value={myRating ? myRating.value : ""} onChange={(e) => handleRate(e.target.value)}>
          <option value="" disabled>Choose</option>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
        </select>
      </label>

      <div className="comments">
        <h4>Comments ({comments.length})</h4>
        {comments.map((c) => (
          <p key={c.id}><b>{c.userName}:</b> {c.text}</p>
        ))}
        <form className="toolbar" onSubmit={handleComment}>
          <input placeholder="Write a comment..." value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn">Post</button>
        </form>
      </div>
    </div>
  );
}
