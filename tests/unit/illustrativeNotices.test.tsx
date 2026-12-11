import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SampleListingsNotice from '../../src/components/SampleListingsNotice';
import { COURSES } from '../../src/data/courses';
import { SKILL_TOPICS } from '../../src/data/skills';
import { buildFallbackCoachPlan } from '../../src/lib/ai';
import { saveCoachPlan, saveCoachProfile } from '../../src/lib/storage';
import CoachPage from '../../src/pages/CoachPage';
import CourseComparePage from '../../src/pages/CourseComparePage';
import CourseDetailPage from '../../src/pages/CourseDetailPage';
import CoursesPage from '../../src/pages/CoursesPage';
import HomePage from '../../src/pages/HomePage';
import MentorDetailPage from '../../src/pages/MentorDetailPage';
import MentorPage from '../../src/pages/MentorPage';
import SearchPage from '../../src/pages/SearchPage';

const EXPECTED_DISCLAIMER =
  'Illustrative figures, not verified. Check current job listings and official sources.';

describe('WP-E illustrative figures & unverified demand disclaimers', () => {
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ available: false }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
  });

  afterEach(() => {
    if (container) {
      container.remove();
      container = null;
    }
    vi.unstubAllGlobals();
  });

  it('renders the illustrative-figures note on SampleListingsNotice, Courses, CourseDetail, Compare, Search, Home, Mentor, MentorDetail, and Coach Career tab', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);

    const renderAndCheck = async (ui: React.ReactElement, extraAction?: () => Promise<void>) => {
      const root = createRoot(container!);
      await act(async () => {
        root.render(ui);
      });
      if (extraAction) {
        await extraAction();
      }
      expect(container!.textContent).toContain(EXPECTED_DISCLAIMER);
      await act(async () => {
        root.unmount();
      });
    };

    await renderAndCheck(
      <MemoryRouter>
        <SampleListingsNotice language="en" />
      </MemoryRouter>
    );

    await renderAndCheck(
      <MemoryRouter>
        <CoursesPage />
      </MemoryRouter>
    );

    const sampleSlug = COURSES[0].slug;
    const secondSlug = COURSES[1].slug;

    await renderAndCheck(
      <MemoryRouter initialEntries={[`/courses/${sampleSlug}`]}>
        <Routes>
          <Route path="/courses/:id" element={<CourseDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await renderAndCheck(
      <MemoryRouter initialEntries={[`/courses/compare?ids=${sampleSlug},${secondSlug}`]}>
        <CourseComparePage />
      </MemoryRouter>
    );

    await renderAndCheck(
      <MemoryRouter initialEntries={['/search?q=Python']}>
        <SearchPage />
      </MemoryRouter>
    );

    await renderAndCheck(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    await renderAndCheck(
      <MemoryRouter>
        <MentorPage />
      </MemoryRouter>
    );

    const skillSlug = SKILL_TOPICS[0].slug;
    await renderAndCheck(
      <MemoryRouter initialEntries={[`/mentor/${skillSlug}`]}>
        <Routes>
          <Route path="/mentor/:slug" element={<MentorDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    const profile = {
      mode: 'school' as const,
      level: 'Class 10',
      marks: [{ subject: 'Maths', scored: 75, max: 100 }],
      interests: ['Python'],
      goal: 'Learn software skills',
      city: 'Delhi',
      language: 'en' as const,
      budget: 'free' as const,
      learningMode: 'online' as const,
      updatedAt: new Date().toISOString(),
    };
    saveCoachProfile(profile);
    saveCoachPlan(buildFallbackCoachPlan(profile));

    await renderAndCheck(
      <MemoryRouter>
        <CoachPage />
      </MemoryRouter>,
      async () => {
        const careerBtn = Array.from(container!.querySelectorAll('button')).find((b) =>
          b.textContent?.includes('Career')
        );
        expect(careerBtn).toBeDefined();
        await act(async () => {
          careerBtn!.click();
        });
      }
    );
  });
});
