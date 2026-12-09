/**
 * Moves programmatic focus to the primary page heading (`<h1>`) inside `<main>` after
 * a client-side route change so keyboard and screen-reader users land at the new view.
 * Returns the focused heading element, or `null` if the lazy view has not mounted `<h1>` yet.
 */
export function focusMainHeading(mainEl: HTMLElement | null): HTMLHeadingElement | null {
  if (!mainEl) return null;
  const heading = mainEl.querySelector('h1');
  if (!(heading instanceof HTMLHeadingElement)) return null;

  if (!heading.hasAttribute('tabindex')) {
    heading.setAttribute('tabindex', '-1');
  }
  heading.focus({ preventScroll: true });
  return heading;
}
