import { useState } from "react";
import PodcastPage from "./PodcastPage";
import Cover from "./Cover";

export const CATEGORIES = ["Technology", "Health", "Business", "Education", "Comedy", "News"];

// STEP 4 - Podcast search & discovery (text search + category filter)
export default function Discover({ db, update, user }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [openPodcast, setOpenPodcast] = useState(null);

  if (openPodcast) {
    // Always read the latest copy from db so likes, plays and comments refresh
    const latest = db.podcasts.find((p) => p.id === openPodcast);
    return <PodcastPage podcast={latest} db={db} update={update} user={user} onBack={() => setOpenPodcast(null)} />;
  }

  const results = db.podcasts.filter((p) => {
    const text = (p.title + " " + p.description).toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesCategory = category === "All" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      <h2>Discover podcasts</h2>
      <div className="toolbar">
        <input placeholder="Search by title or topic..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {results.length === 0 && <p className="muted">No podcasts match your search. Try another word or category.</p>}

      <div className="grid">
        {results.map((p) => {
          const subscribers = db.subs.filter((s) => s.podcastId === p.id).length;
          return (
            <div key={p.id} className="card clickable" onClick={() => setOpenPodcast(p.id)}>
              <Cover podcast={p} />
              <h3>{p.title}</h3>
              <span className="tag">{p.category}</span>
              <p>{p.description}</p>
              <small className="muted">{subscribers} subscribers</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}
