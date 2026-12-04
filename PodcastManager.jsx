import { useState } from "react";
import { uid } from "../storage";
import { CATEGORIES } from "./Discover";

const emptyForm = { id: "", title: "", description: "", category: CATEGORIES[0], cover: "" };

// Podcast CRUD: Create, Read (list), Update (edit), Delete
export default function PodcastManager({ db, update, user, selectedId, onSelect }) {
  const [form, setForm] = useState(emptyForm);

  // Creators see only their own podcasts, the admin sees everything
  const myPodcasts = user.role === "admin" ? db.podcasts : db.podcasts.filter((p) => p.ownerId === user.id);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Cover photo upload (kept as a data URL, max 300 KB for this demo)
  const handleCover = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 300 * 1024) return alert("Image must be under 300 KB.");
    const reader = new FileReader();
    reader.onload = () => setForm((old) => ({ ...old, cover: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    update((data) => {
      if (form.id) {
        // EDIT: find the podcast and overwrite its fields
        const podcast = data.podcasts.find((p) => p.id === form.id);
        podcast.title = form.title;
        podcast.description = form.description;
        podcast.category = form.category;
        podcast.cover = form.cover;
      } else {
        // CREATE
        data.podcasts.push({ ...form, id: uid(), ownerId: user.id });
      }
    });
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this podcast and all its episodes?")) return;
    update((data) => {
      data.podcasts = data.podcasts.filter((p) => p.id !== id);
      data.episodes = data.episodes.filter((e) => e.podcastId !== id); // remove children too
      data.subs = data.subs.filter((s) => s.podcastId !== id);
    });
    if (selectedId === id) onSelect(null);
  };

  return (
    <div>
      <h2>{user.role === "admin" ? "All podcasts" : "My podcasts"}</h2>

      <form className="card form" onSubmit={handleSave}>
        <h3>{form.id ? "Edit podcast" : "New podcast"}</h3>
        <input name="title" placeholder="Podcast title" value={form.title} onChange={handleChange} />
        <textarea name="description" placeholder="What is this podcast about?" value={form.description} onChange={handleChange} />
        <label>Cover image <input type="file" accept="image/*" onChange={handleCover} /></label>
        {form.cover && <img className="thumb" src={form.cover} alt="Cover preview" />}
        <select name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <div>
          <button className="btn">{form.id ? "Save changes" : "Create podcast"}</button>
          {form.id && <button type="button" className="btn-light dark-text" onClick={() => setForm(emptyForm)}>Cancel</button>}
        </div>
      </form>

      {myPodcasts.length === 0 && <p className="muted">You have no podcasts yet. Create your first one above.</p>}
      {myPodcasts.map((p) => (
        <div key={p.id} className={selectedId === p.id ? "card row selected" : "card row"}>
          <div>
            <b>{p.title}</b> <span className="tag">{p.category}</span>
          </div>
          <div>
            <button className="btn-small" onClick={() => onSelect(p.id)}>Episodes</button>
            <button className="btn-small" onClick={() => setForm(p)}>Edit</button>
            <button className="btn-small danger" onClick={() => handleDelete(p.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
