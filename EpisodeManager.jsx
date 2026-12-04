import { useState } from "react";
import { uid, isLive } from "../storage";
import MediaPlayer from "./MediaPlayer";

// datetime-local inputs need the format "YYYY-MM-DDTHH:mm" in local time
const toInputValue = (date) =>
  new Date(new Date(date).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

const makeEmptyForm = () => ({ id: "", title: "", description: "", audio: "", transcript: "", publishAt: toInputValue(new Date()) });

// Episode CRUD + audio upload + scheduling + show notes
export default function EpisodeManager({ podcast, db, update }) {
  const [form, setForm] = useState(makeEmptyForm);
  const [error, setError] = useState("");

  const episodes = db.episodes.filter((e) => e.podcastId === podcast.id);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Audio upload: read the file and keep it as a data URL.
  // (A real server would store the file and return a URL. 2 MB limit because localStorage is small.)
  const handleAudio = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("File is larger than 2 MB. Use a shorter clip for this demo.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => setForm((old) => ({ ...old, audio: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Episode title is required.");
    setError("");
    const publishAt = new Date(form.publishAt).toISOString();

    update((data) => {
      if (form.id) {
        const ep = data.episodes.find((x) => x.id === form.id);
        Object.assign(ep, { title: form.title, description: form.description, audio: form.audio, transcript: form.transcript, publishAt });
      } else {
        data.episodes.push({ ...form, id: uid(), podcastId: podcast.id, publishAt, plays: 0 });

        // Email notification (simulated): write one "email" for every subscriber
        data.subs
          .filter((s) => s.podcastId === podcast.id)
          .forEach((s) => {
            const listener = data.users.find((u) => u.id === s.userId);
            if (listener) {
              data.emails.push({ id: uid(), to: listener.email, subject: `New episode of ${podcast.title}: ${form.title}`, date: new Date().toISOString() });
            }
          });
      }
    });
    setForm(makeEmptyForm());
  };

  const handleEdit = (ep) => setForm({ ...ep, publishAt: toInputValue(ep.publishAt) });

  const handleDelete = (id) => {
    if (window.confirm("Delete this episode?")) {
      update((data) => {
        data.episodes = data.episodes.filter((e) => e.id !== id);
      });
    }
  };

  return (
    <div>
      <h2>Episodes of {podcast.title}</h2>

      <form className="card form" onSubmit={handleSave}>
        <h3>{form.id ? "Edit episode" : "New episode"}</h3>
        <input name="title" placeholder="Episode title" value={form.title} onChange={handleChange} />
        <textarea name="description" placeholder="Short description" value={form.description} onChange={handleChange} />
        <label>Music, audio or video file <input type="file" accept="audio/*,video/*" onChange={handleAudio} /></label>
        <MediaPlayer src={form.audio} />
        <label>Publish on <input name="publishAt" type="datetime-local" value={form.publishAt} onChange={handleChange} /></label>
        <textarea name="transcript" placeholder="Show notes / transcript (optional)" value={form.transcript} onChange={handleChange} />
        {error && <p className="error">{error}</p>}
        <div>
          <button className="btn">{form.id ? "Save changes" : "Add episode"}</button>
          {form.id && <button type="button" className="btn-light dark-text" onClick={() => setForm(makeEmptyForm())}>Cancel</button>}
        </div>
      </form>

      {episodes.length === 0 && <p className="muted">No episodes yet. Add the first one above.</p>}
      {episodes.map((ep) => (
        <div key={ep.id} className="card row">
          <div>
            <b>{ep.title}</b>
            <br />
            <small className="muted">
              {isLive(ep) ? "Live" : "Scheduled"} · {new Date(ep.publishAt).toLocaleString()} · {ep.plays} plays
            </small>
          </div>
          <div>
            <button className="btn-small" onClick={() => handleEdit(ep)}>Edit</button>
            <button className="btn-small danger" onClick={() => handleDelete(ep.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
