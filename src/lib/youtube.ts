/**
 * Optional blocklist of known-dead or removed YouTube video IDs so player UIs
 * avoid rendering broken embeds without editing static data files.
 */
export const DEAD_YOUTUBE_VIDEO_IDS: ReadonlySet<string> = new Set<string>([]);

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{6,20}$/;

export function isYoutubeIdBlocked(
  videoId: string | undefined | null,
  blocklist: ReadonlySet<string> = DEAD_YOUTUBE_VIDEO_IDS
): boolean {
  if (!videoId) return true;
  const trimmed = videoId.trim();
  if (!YOUTUBE_ID_PATTERN.test(trimmed)) return true;
  return blocklist.has(trimmed);
}

export function filterBlockedYoutubeVideos<T extends { id: string }>(
  videos: readonly T[],
  blocklist: ReadonlySet<string> = DEAD_YOUTUBE_VIDEO_IDS
): T[] {
  return videos.filter((video) => !isYoutubeIdBlocked(video.id, blocklist));
}

export function getYoutubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId.trim())}`;
}

export function getYoutubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId.trim())}`;
}
