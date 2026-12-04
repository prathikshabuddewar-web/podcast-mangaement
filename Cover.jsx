// Shows the podcast cover photo, or the first letter when no photo is uploaded
export default function Cover({ podcast, big }) {
  const cls = big ? "cover big" : "cover";
  if (podcast.cover) return <img className={cls} src={podcast.cover} alt={podcast.title} />;
  return <div className={cls}>{podcast.title[0]}</div>;
}
