import { describe, expect, it } from 'vitest';
import { COURSE_META, COURSES } from '../../src/data/courses';

const rawDataFiles = import.meta.glob('../../src/data/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

describe('WP1: sample course data and misleading content safeguards', () => {
  it('ensures every course provider starts with Demo and meta fields are neutralized', () => {
    expect(COURSES.length).toBeGreaterThan(0);
    for (const course of COURSES) {
      expect(course.provider.startsWith('Demo')).toBe(true);
      const meta = COURSE_META[course.slug];
      if (meta) {
        expect(meta.placementAssistance).toBe(false);
        expect(meta.certification).toBe(
          'स्वYAM course-completion badge (not an official certificate)'
        );
        expect(
          meta.trainerName === 'Demo Instructor' || meta.trainerName === 'स्वYAM Learning Team'
        ).toBe(true);
      }
    }
  });

  it('ensures Tech Mahindra, Tata, NSTI, and NSQF do not appear anywhere under src/data', () => {
    const entries = Object.entries(rawDataFiles);
    expect(entries.length).toBeGreaterThan(0);
    const forbidden = /\b(Tech Mahindra|Tata|NSTI|NSQF)\b/i;

    for (const [, content] of entries) {
      expect(content).not.toMatch(forbidden);
    }
  });
});
