import { useState } from "react";
import PodcastManager from "./PodcastManager";
import EpisodeManager from "./EpisodeManager";

// Left side: list of podcasts. Right side: episodes of the selected podcast.
export default function Manage({ db, update, user }) {
  const [selectedId, setSelectedId] = useState(null);
  const selected = db.podcasts.find((p) => p.id === selectedId);

  return (
    <div className="two-col">
      <PodcastManager db={db} update={update} user={user} selectedId={selectedId} onSelect={setSelectedId} />
      {selected ? (
        <EpisodeManager key={selected.id} podcast={selected} db={db} update={update} />
      ) : (
        <p className="muted">Select a podcast to manage its episodes.</p>
      )}
    </div>
  );
}
