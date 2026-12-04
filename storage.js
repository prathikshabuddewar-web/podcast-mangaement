// STEP 1 - Data layer.
// We use localStorage as a mini database so the project runs without a backend.
// Later, replace loadDB/saveDB with fetch() calls to a real REST API (see api-example/).

const DB_KEY = "podcasthub_db_v2";
const SESSION_KEY = "podcasthub_session";

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// An episode is "live" once its publish date has passed (Episode Scheduling)
export const isLive = (episode) => new Date(episode.publishAt) <= new Date();

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

// Demo data so the app is not empty on first run
const seedData = {
  users: [
    { id: "u1", name: "Admin", email: "admin@pod.com", password: "admin123", role: "admin" },
    { id: "u2", name: "Riya Creator", email: "creator@pod.com", password: "creator123", role: "creator" },
    { id: "u3", name: "Arjun Listener", email: "listener@pod.com", password: "listener123", role: "listener" },
  ],
  podcasts: [
    { id: "p1", ownerId: "u2", title: "Code Brew", category: "Technology", description: "Weekly chats about web development and developer careers." },
    { id: "p2", ownerId: "u2", title: "Mind Matters", category: "Health", description: "Simple habits for focus, sleep and stress." },
  ],
  episodes: [
    { id: "e1", podcastId: "p1", title: "Why teams choose React", description: "Components, state and the virtual DOM.", audio: "/media/calm-music.wav", publishAt: daysAgo(5), transcript: "Welcome to Code Brew. Today we talk about React...", plays: 12 },
    { id: "e2", podcastId: "p1", title: "Hooks made simple", description: "useState and useEffect in plain words.", audio: "/media/sample-video.mp4", publishAt: daysAgo(1), transcript: "", plays: 4 },
    { id: "e3", podcastId: "p2", title: "Sleep better tonight", description: "Five small changes to your evening routine.", audio: "/media/upbeat-music.wav", publishAt: daysAgo(2), transcript: "", plays: 7 },
  ],
  subs: [],      // { userId, podcastId }
  comments: [],  // { id, episodeId, userName, text, date }
  ratings: [],   // { episodeId, userId, value }
  emails: [],    // simulated email notifications { id, to, subject, date }
};

export function loadDB() {
  const saved = localStorage.getItem(DB_KEY);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(DB_KEY, JSON.stringify(seedData));
  return seedData;
}

export const saveDB = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

export const getSession = () => JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
export const setSession = (user) =>
  user ? localStorage.setItem(SESSION_KEY, JSON.stringify(user)) : localStorage.removeItem(SESSION_KEY);

// Average rating of one episode (returns 0 when nobody has rated)
export function averageRating(db, episodeId) {
  const list = db.ratings.filter((r) => r.episodeId === episodeId);
  if (list.length === 0) return 0;
  return list.reduce((sum, r) => sum + r.value, 0) / list.length;
}
