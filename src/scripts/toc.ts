/**
 * Highlights the case-study contents link for the section being read.
 * Links are `[data-toc] a[href^="#"]`; the active one gets aria-current.
 */
export function initToc(): void {
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>('[data-toc] a[href^="#"]'),
  ];
  const targets = links
    .map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
    .filter((el): el is HTMLElement => el !== null);
  if (targets.length === 0) return;

  const setActive = (id: string) => {
    for (const a of links) {
      if (a.hash.slice(1) === id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
  };

  // A clicked link stays active until the reader scrolls on their own: near
  // the end of the page, short sections can't all reach the line below.
  let clicked: HTMLElement | null = null;
  const forget = () => (clicked = null);
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    window.addEventListener(type, forget, { passive: true });
  }
  for (const a of links) {
    a.addEventListener("click", () => {
      clicked = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      // Already at the bottom, the page may not scroll at all.
      if (clicked) setActive(clicked.id);
    });
  }

  // The active section is the last heading above a line ~30% down the screen;
  // at the bottom of the page, where the last ones can't reach it, the last.
  const update = () => {
    const line = window.innerHeight * 0.3;
    let current = targets[0];
    for (const t of targets) {
      if (t.getBoundingClientRect().top <= line) current = t;
    }
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;
    if (atBottom) current = targets.at(-1) ?? current;
    if (clicked && targets.includes(clicked)) current = clicked;
    setActive(current.id);
  };

  let queued = false;
  window.addEventListener(
    "scroll",
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    },
    { passive: true },
  );
  update();
}
