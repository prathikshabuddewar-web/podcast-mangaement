// Plays music/audio or video. Works with uploaded files (data:...) and files in /public/media
const isVideo = (src) => src.startsWith("data:video") || src.endsWith(".mp4") || src.endsWith(".webm");

export default function MediaPlayer({ src, onPlay }) {
  if (!src) return null;
  if (isVideo(src)) return <video controls src={src} onPlay={onPlay} className="media-video" />;
  return <audio controls src={src} onPlay={onPlay} />;
}
