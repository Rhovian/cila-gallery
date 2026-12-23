// The artwork viewer: controls the dialog in Viewer.astro, over a collection page
// or its room. The URL's fragment names the open work, so links can be shared and
// Back closes the viewer.

import { collections } from '~/content';
import { picture, workUrl, worksOf } from '~/content/catalogue';
import { frameStyle } from '~/content/framing';
import { inquiry } from '~/content/inquiry';

const MAX_ZOOM = 6;
const TAP = 8;       // most a finger moves in a tap (px)
const SWIPE = 50;    // least it moves to turn to the next work (px)
const SIZES = '(max-aspect-ratio: 1/1) 90vw, 60vw';
const FADE_MS = 460; // a little over the CSS fade

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const dialog = $<HTMLDialogElement>('viewer');
const stage = $('stage');
const frame = $('frame');
const img = frame.querySelector('img')!;
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

const collection = collections.find((c) => c.id === dialog.dataset.collection)!;
const works = worksOf(collection);

interface Position { work: number; view: number }
/** Where the open picture came from, to return it there. */
interface Source {
  artwork: string;
  rect: () => DOMRect | undefined;
  opener: Element | null;
  onToggle?: (open: boolean) => void;
}

let at: Position = { work: 0, view: 0 };
let source: Source | null = null;
let closing = 0;
// The picture's scale and offset from its frame.
let [scale, x, y] = [1, 0, 0];

/** Accepts a work's ID or that of one of its photographs. */
function find(id: string): Position | null {
  const work = works.findIndex((w) => w.id === id || w.views.some((v) => v.artwork.id === id));
  return work < 0 ? null : { work, view: Math.max(0, works[work]!.views.findIndex((v) => v.artwork.id === id)) };
}
const inUrl = () => find(decodeURIComponent(location.hash.slice(1)));
const work = () => works[at.work]!;
const view = () => work().views[at.view]!;
const inspecting = () => dialog.classList.contains('inspect');

// ---- the picture ------------------------------------------------------------

function draw(smooth: boolean) {
  img.style.transition = smooth && !calm.matches ? 'transform .5s cubic-bezier(.3,.7,.2,1)' : 'none';
  img.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  if (!smooth) img.getBoundingClientRect(); // so a transition can start from here
}

function rest() {
  [scale, x, y] = [1, 0, 0];
  draw(true);
}

/** Lay the picture exactly over a rectangle on screen. */
function cover(r: DOMRect, smooth = false) {
  const f = frame.getBoundingClientRect();
  scale = r.width / f.width;
  x = r.x + r.width / 2 - f.x - f.width / 2;
  y = r.y + r.height / 2 - f.y - f.height / 2;
  draw(smooth);
}

/** Zoom about a point on screen. */
function zoom(to: number, px = innerWidth / 2, py = innerHeight / 2) {
  const f = frame.getBoundingClientRect();
  const dx = px - f.x - f.width / 2;
  const dy = py - f.y - f.height / 2;
  x = dx - ((dx - x) * to) / scale;
  y = dy - ((dy - y) * to) / scale;
  scale = to;
}

/** Bring the inspected picture back within the limits of zoom and screen. */
function settle(smooth: boolean) {
  const f = frame.getBoundingClientRect();
  const within = (offset: number, size: number, room: number) => {
    const most = Math.max(0, (size * scale - room) / 2);
    return Math.min(most, Math.max(-most, offset));
  };
  zoom(Math.min(MAX_ZOOM, Math.max(1, scale)));
  x = within(x, f.width, innerWidth);
  y = within(y, f.height, innerHeight);
  draw(smooth);
}

/** Fill the screen with the picture, without moving it yet. */
function enter() {
  const r = img.getBoundingClientRect();
  img.removeAttribute('srcset'); // leaves the full photograph, to look at closely
  dialog.classList.add('inspect');
  cover(r);
}

function enterAt(px: number, py: number) {
  const r = frame.getBoundingClientRect();
  enter();
  const f = frame.getBoundingClientRect();
  scale = 2.2;
  x = -((px - r.x) / r.width - 0.5) * f.width * scale;
  y = -((py - r.y) / r.height - 0.5) * f.height * scale;
  settle(true);
  $('done').focus();
}

function leave() {
  const r = img.getBoundingClientRect();
  dialog.classList.remove('inspect');
  cover(r);
  rest();
  $('inspect').focus();
}

// ---- the work ---------------------------------------------------------------

function showView() {
  const { title, views } = work();
  const { artwork, image } = view();
  img.removeAttribute('srcset'); // or the last picture stays, stretched, until this one loads
  img.removeAttribute('src');
  Object.assign(img, picture(collection, image, SIZES));
  img.alt = title + (at.view ? ', second angle' : '');
  frame.style.cssText = `--ratio:${image.aspect};--most:${image.width * 1.5}px;${frameStyle(artwork, image)}`;
  $('angle').hidden = views.length < 2;
  $('angle').textContent = at.view ? 'View first angle' : 'View second angle';
}

function fill(position: Position) {
  at = position;
  showView();
  const { title, fullTitle, story = '', account = '', artwork: { medium, dimensions, year } } = work();
  $('name').textContent = title;
  $('story').textContent = story;
  $('story').hidden = !story;
  $('account').textContent = account;
  $('account').hidden = !account;
  $('spec').innerText = [medium, dimensions, year].filter(Boolean).join('\n');
  $('position').textContent = `${at.work + 1} / ${works.length}`;
  $<HTMLAnchorElement>('mail').href = inquiry(collection, fullTitle);
  $('copied').textContent = '';
  for (const by of [1, works.length - 1]) {
    Object.assign(new Image(), picture(collection, works[(at.work + by) % works.length]!.views[0]!.image, SIZES));
  }
}

function step(by: 1 | -1) {
  fill({ work: (at.work + by + works.length) % works.length, view: 0 });
  history.replaceState(history.state, '', `#${work().id}`);
  dialog.scrollTop = 0;
  [scale, x, y] = [1, by * 70, 0];
  draw(false);
  rest();
}

// ---- opening and closing ----------------------------------------------------

/** Where the picture came from, if that is on screen. */
function origin(): DOMRect | undefined {
  const r = source?.artwork === view().artwork.id ? source.rect() : undefined;
  return r && r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? r : undefined;
}

function show(position: Position) {
  clearTimeout(closing);
  closing = 0;
  fill(position);
  dialog.classList.remove('inspect');
  document.documentElement.classList.add('viewing');
  source?.onToggle?.(true);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  [scale, x, y] = [1, 0, 0];
  draw(false);
  const from = origin();
  if (from) cover(from);
  dialog.classList.add('shown');
  rest();
}

function finish() {
  clearTimeout(closing);
  closing = 0;
  dialog.close();
  document.documentElement.classList.remove('viewing');
  source?.onToggle?.(false);
  if (source?.opener instanceof HTMLElement) source.opener.focus({ preventScroll: true });
  source = null;
}

function hide() {
  if (closing) return;
  dialog.classList.remove('shown', 'inspect');
  const to = origin();
  if (to) cover(to, true);
  if (calm.matches) finish();
  else closing = window.setTimeout(finish, FADE_MS);
}

function close() {
  if (history.state?.viewer) history.back(); // popstate hides it
  else {
    history.replaceState(null, '', location.pathname + location.search);
    hide();
  }
}

export const viewer = {
  /** Open an artwork, moving its picture from where it is on screen. */
  open(artwork: string, rect: () => DOMRect | undefined, onToggle?: (open: boolean) => void) {
    const position = find(artwork);
    if (!position) return;
    if (closing) finish();
    const opener = document.activeElement === document.body ? null : document.activeElement;
    source = { artwork, rect, opener, onToggle };
    if (!inUrl()) history.pushState({ viewer: true }, '', `#${works[position.work]!.id}`);
    show(position);
  },
  /** The artwork named in this page's URL, if any. */
  linked(): string | undefined {
    const position = inUrl();
    return position ? works[position.work]!.views[position.view]!.artwork.id : undefined;
  }
};

// ---- controls ---------------------------------------------------------------

window.addEventListener('popstate', () => {
  const position = inUrl();
  if (position && (!dialog.open || closing)) show(position);
  else if (!position && dialog.open) hide();
});

const zoomBy = (factor: number) => {
  zoom(scale * factor);
  settle(true);
};
$('close').onclick = close;
$('next').onclick = () => step(1);
$('prev').onclick = () => step(-1);
$('angle').onclick = () => {
  at.view = (at.view + 1) % work().views.length;
  showView();
};
$('inspect').onclick = () => {
  const r = frame.getBoundingClientRect();
  enterAt(r.x + r.width / 2, r.y + r.height / 2);
};
$('done').onclick = leave;
$('more').onclick = () => zoomBy(1.5);
$('less').onclick = () => zoomBy(1 / 1.5);
$('share').onclick = async () => {
  const url = `${location.origin}${workUrl(collection, work().id)}`;
  const copied = await navigator.clipboard?.writeText(url).then(() => true, () => false);
  $('copied').textContent = copied ? 'Link copied.' : url;
};

const back = () => (inspecting() ? leave() : close());
dialog.addEventListener('cancel', (e) => {
  e.preventDefault();
  back();
});
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]
};
// Captured, so the page behind never sees keys meant for the viewer.
window.addEventListener('keydown', (e) => {
  if (!dialog.open || e.metaKey || e.ctrlKey || e.altKey) return;
  const arrow = ARROWS[e.key];
  if (e.key === 'Escape') back();
  else if (inspecting() && arrow) {
    x += arrow[0] * 90;
    y += arrow[1] * 90;
    settle(true);
  } else if (inspecting() && ['+', '=', '-'].includes(e.key)) zoomBy(e.key === '-' ? 1 / 1.5 : 1.5);
  else if (arrow?.[0]) step(arrow[0] > 0 ? -1 : 1);
  else return;
  e.preventDefault();
  e.stopPropagation();
}, true);
window.addEventListener('resize', () => {
  if (inspecting()) settle(false);
});

// Tap to look closer, drag or pinch while there, and swipe between works. GSAP's
// Draggable and Observer (3.15) cover dragging and swipes but have no pinch or zoom.
const fingers = new Map<number, { x: number; y: number }>();
let moved = 0;
const grip = () => {
  const [a, b = a] = [...fingers.values()];
  return { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2, spread: Math.hypot(a!.x - b!.x, a!.y - b!.y) };
};
stage.addEventListener('pointerdown', (e) => {
  if (e.button || closing) return;
  if (!fingers.size) moved = 0;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  stage.setPointerCapture(e.pointerId);
  if (fingers.size === 2) {
    moved = TAP;
    if (!inspecting()) enter();
  }
});
stage.addEventListener('pointermove', (e) => {
  if (!fingers.has(e.pointerId)) return;
  const a = grip();
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const b = grip();
  moved += Math.hypot(b.x - a.x, b.y - a.y);
  const pinching = fingers.size === 2;
  if (pinching && a.spread) zoom(Math.min(MAX_ZOOM, (scale * b.spread) / a.spread), a.x, a.y);
  if (inspecting() && (scale > 1 || pinching)) y += b.y - a.y;
  else if (e.pointerType === 'mouse') return;
  x += b.x - a.x;
  draw(false);
});
const release = (e: PointerEvent) => {
  if (!fingers.delete(e.pointerId) || fingers.size) return;
  const lifted = e.type === 'pointerup';
  if (lifted && moved < TAP) {
    if (!inspecting()) return enterAt(e.clientX, e.clientY);
    zoom(scale > 1.05 ? 1 : 2.5, e.clientX, e.clientY);
  } else if (lifted && scale === 1 && Math.abs(x) > SWIPE) return step(x < 0 ? 1 : -1);
  if (inspecting()) settle(true);
  else rest();
};
stage.addEventListener('pointerup', release);
stage.addEventListener('pointercancel', release);
stage.addEventListener('wheel', (e) => {
  // A trackpad pinch arrives as a wheel with ctrlKey.
  if (!inspecting()) {
    if (!e.ctrlKey) return;
    enter();
  }
  e.preventDefault();
  zoom(Math.min(MAX_ZOOM, scale * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002))), e.clientX, e.clientY);
  settle(false);
}, { passive: false });
