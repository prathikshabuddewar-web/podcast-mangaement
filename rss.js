// Bonus - RSS feed generation. Builds a standard podcast RSS 2.0 file.

const escapeXml = (text = "") =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function buildRSS(podcast, episodes) {
  const items = episodes
    .map(
      (ep) => `    <item>
      <title>${escapeXml(ep.title)}</title>
      <description>${escapeXml(ep.description)}</description>
      <pubDate>${new Date(ep.publishAt).toUTCString()}</pubDate>
      <guid>${ep.id}</guid>
    </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(podcast.title)}</title>
    <description>${escapeXml(podcast.description)}</description>
    <category>${escapeXml(podcast.category)}</category>
${items}
  </channel>
</rss>`;
}

// Downloads the XML text as a file in the browser
export function downloadRSS(podcast, episodes) {
  const blob = new Blob([buildRSS(podcast, episodes)], { type: "application/rss+xml" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${podcast.title.replace(/\s+/g, "-").toLowerCase()}.xml`;
  link.click();
}
