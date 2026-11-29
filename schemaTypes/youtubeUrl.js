// Keep in sync with bba-site/src/lib/youtube.ts.
// Only extract an ID from known URL shapes; never use CMS input as an iframe URL.
/** @param {unknown} value @returns {string | null} */
export function youtubeVideoId(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new globalThis.URL(value.trim());
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.port) return null;
    let id = null;
    if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname) && url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else if (["youtu.be", "www.youtu.be"].includes(url.hostname) && /^\/[^/]+\/?$/.test(url.pathname)) {
      id = url.pathname.split("/")[1];
    }
    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
