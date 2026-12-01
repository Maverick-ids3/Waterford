export type ParsedVideo =
  | { kind: 'embed'; embedUrl: string }
  | { kind: 'file'; src: string }
  | null;

/**
 * Converts a YouTube, Vimeo, or direct video file URL into a renderable player descriptor.
 */
export function parseVideoSource(rawUrl?: string | null): ParsedVideo {
  const url = rawUrl?.trim();
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id) {
        return { kind: 'embed', embedUrl: `https://www.youtube.com/embed/${id}` };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/embed/')[1]?.split('/')[0];
        if (id) return { kind: 'embed', embedUrl: `https://www.youtube.com/embed/${id}` };
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0];
        if (id) return { kind: 'embed', embedUrl: `https://www.youtube.com/embed/${id}` };
      }
      const v = parsed.searchParams.get('v');
      if (v) {
        return { kind: 'embed', embedUrl: `https://www.youtube.com/embed/${v}` };
      }
    }

    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const segments = parsed.pathname.split('/').filter(Boolean);
      const id = segments[segments.length - 1];
      if (id && /^\d+$/.test(id)) {
        return { kind: 'embed', embedUrl: `https://player.vimeo.com/video/${id}` };
      }
    }
  } catch {
    // Allow relative paths if ever provided
  }

  return { kind: 'file', src: url };
}
