import { beforeEach, describe, expect, it } from 'vitest';
import {
  PLAUSIBLE_SCRIPT_SRC,
  initOptionalAnalytics,
  isDoNotTrackEnabled,
} from '../../src/lib/analytics';

describe('optional Plausible analytics and Do Not Track handling', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
  });

  it('does nothing when VITE_PLAUSIBLE_DOMAIN is missing or invalid', () => {
    expect(initOptionalAnalytics('')).toEqual({ enabled: false, reason: 'missing_domain' });
    expect(initOptionalAnalytics('   ')).toEqual({ enabled: false, reason: 'missing_domain' });
    expect(initOptionalAnalytics('invalid domain/<script>')).toEqual({
      enabled: false,
      reason: 'invalid_domain',
    });
    expect(document.head.querySelectorAll('script')).toHaveLength(0);
  });

  it('honors Do Not Track and Global Privacy Control across browser conventions', () => {
    expect(isDoNotTrackEnabled({ navigator: { doNotTrack: '1' } })).toBe(true);
    expect(isDoNotTrackEnabled({ navigator: { doNotTrack: 'yes' } })).toBe(true);
    expect(isDoNotTrackEnabled({ navigator: { msDoNotTrack: '1' } })).toBe(true);
    expect(isDoNotTrackEnabled({ window: { doNotTrack: '1' } })).toBe(true);
    expect(isDoNotTrackEnabled({ navigator: { globalPrivacyControl: true } })).toBe(true);
    expect(isDoNotTrackEnabled({ navigator: { doNotTrack: '0' }, window: {} })).toBe(false);

    const dntBlocked = initOptionalAnalytics('swayam.example.org', {
      navigator: { doNotTrack: '1' },
    });
    expect(dntBlocked).toEqual({ enabled: false, reason: 'do_not_track' });
    expect(document.head.querySelectorAll('script')).toHaveLength(0);
  });

  it('loads the Plausible script once when domain is valid and Do Not Track is disabled', () => {
    const first = initOptionalAnalytics('swayam.example.org', {
      navigator: { doNotTrack: '0', globalPrivacyControl: false },
      window: {},
    });
    expect(first).toEqual({ enabled: true, reason: 'loaded' });

    const scripts = document.head.querySelectorAll('script[data-swayam-plausible="true"]');
    expect(scripts).toHaveLength(1);
    const script = scripts[0] as HTMLScriptElement;
    expect(script.defer).toBe(true);
    expect(script.src).toBe(PLAUSIBLE_SCRIPT_SRC);
    expect(script.getAttribute('data-domain')).toBe('swayam.example.org');

    const second = initOptionalAnalytics('swayam.example.org', {
      navigator: { doNotTrack: null },
      window: {},
    });
    expect(second).toEqual({ enabled: true, reason: 'already_loaded' });
    expect(document.head.querySelectorAll('script')).toHaveLength(1);
  });
});
