import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SarthiChalkboard } from '../../src/components/SarthiChalkboard';
import { focusMainHeading } from '../../src/lib/a11y';
import type { BlackboardSolution } from '../../src/types/app';

const SAMPLE_BOARD: BlackboardSolution = {
  given: ['u = 0 m/s', 'a = 2 m/s²', 't = 5 s'],
  formula: 'v = u + at',
  steps: [
    { board: 'v = 0 + 2 × 5', say: 'Substitute u, a, and t into v = u + at' },
    { board: 'v = 10 m/s', say: 'Multiply 2 by 5 to get 10 meters per second' },
  ],
  answer: '10 m/s',
};

describe('accessibility helpers and chalkboard live announcements', () => {
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    if (container) {
      container.remove();
      container = null;
    }
  });

  it('moves focus to the main h1 heading on route change without overriding existing tabindex', () => {
    const main = document.createElement('main');
    const h1 = document.createElement('h1');
    h1.textContent = 'My Class';
    main.appendChild(h1);
    document.body.appendChild(main);

    const focused = focusMainHeading(main);
    expect(focused).toBe(h1);
    expect(h1.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(h1);

    h1.setAttribute('tabindex', '0');
    focusMainHeading(main);
    expect(h1.getAttribute('tabindex')).toBe('0');

    main.remove();
  });

  it('announces chalkboard steps cleanly in a polite aria-live region as steps advance', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <SarthiChalkboard
          solution={SAMPLE_BOARD}
          language="en"
          autoPlay={false}
          title="Kinematics"
        />
      );
    });

    const liveRegion = container.querySelector('[data-testid="chalkboard-live-region"]');
    expect(liveRegion).not.toBeNull();
    expect(liveRegion?.getAttribute('aria-live')).toBe('polite');
    expect(liveRegion?.getAttribute('aria-atomic')).toBe('true');
    expect(liveRegion?.textContent).toContain('Step 1 of 5');

    const nextBtn = container.querySelector('button[aria-label="Next step"]') as HTMLButtonElement;
    expect(nextBtn).not.toBeNull();

    await act(async () => {
      nextBtn.click();
    });
    expect(liveRegion?.textContent).toContain('Step 2 of 5');
    expect(liveRegion?.textContent).toContain('Formula: v = u + at');

    await act(async () => {
      root.unmount();
    });
  });
});
