// Opens the pictures on a page in the artwork viewer, from where they hang.

import { viewer } from './viewer';

const pictureOf = (artwork: string) => document.querySelector(`.art[data-view="${artwork}"] img`);
const open = (artwork: string) => viewer.open(artwork, () => pictureOf(artwork)?.getBoundingClientRect());

for (const link of document.querySelectorAll<HTMLElement>('[data-view]')) {
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab or window
    e.preventDefault();
    open(link.dataset.view!);
  });
}
// A link to /gallery/<collection>#<work> opens the work over its place on the page.
const linked = viewer.linked();
if (linked) {
  pictureOf(linked)?.scrollIntoView({ block: 'center', behavior: 'instant' });
  open(linked);
}
