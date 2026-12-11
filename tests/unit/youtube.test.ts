import { describe, expect, it } from 'vitest';
import {
  filterBlockedYoutubeVideos,
  getYoutubeEmbedUrl,
  getYoutubeWatchUrl,
  isYoutubeIdBlocked,
} from '../../src/lib/youtube';

describe('youtube helpers and blocklist', () => {
  it('validates IDs and honors custom known-dead blocklists', () => {
    const blocklist = new Set(['dead1234567']);
    expect(isYoutubeIdBlocked('rsc6e_JEDY0', blocklist)).toBe(false);
    expect(isYoutubeIdBlocked('dead1234567', blocklist)).toBe(true);
    expect(isYoutubeIdBlocked('', blocklist)).toBe(true);
    expect(isYoutubeIdBlocked('bad id with spaces', blocklist)).toBe(true);
  });

  it('filters blocked video entries and builds safe embed/watch URLs', () => {
    const blocklist = new Set(['deadVideo01']);
    const kept = filterBlockedYoutubeVideos(
      [
        { id: 'rsc6e_JEDY0', title: 'Keep' },
        { id: 'deadVideo01', title: 'Dead' },
      ],
      blocklist
    );
    expect(kept).toEqual([{ id: 'rsc6e_JEDY0', title: 'Keep' }]);
    expect(getYoutubeEmbedUrl('rsc6e_JEDY0')).toBe(
      'https://www.youtube-nocookie.com/embed/rsc6e_JEDY0'
    );
    expect(getYoutubeWatchUrl('rsc6e_JEDY0')).toBe('https://www.youtube.com/watch?v=rsc6e_JEDY0');
  });
});
