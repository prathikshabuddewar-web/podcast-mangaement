// Bonus - REST API for a mobile app (Node + Express).
// Run:  npm install express cors  ->  node server.js
// Mobile app calls: GET http://localhost:5000/api/podcasts
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

let podcasts = [{ id: "p1", title: "Code Brew", category: "Technology" }];
let episodes = [{ id: "e1", podcastId: "p1", title: "Why teams choose React" }];

app.get("/api/podcasts", (req, res) => res.json(podcasts));
app.get("/api/podcasts/:id/episodes", (req, res) =>
  res.json(episodes.filter((e) => e.podcastId === req.params.id))
);
app.post("/api/podcasts", (req, res) => {
  const podcast = { id: String(Date.now()), ...req.body };
  podcasts.push(podcast);
  res.status(201).json(podcast);
});
app.delete("/api/podcasts/:id", (req, res) => {
  podcasts = podcasts.filter((p) => p.id !== req.params.id);
  res.sendStatus(204);
});

app.listen(5000, () => console.log("API running on port 5000"));
