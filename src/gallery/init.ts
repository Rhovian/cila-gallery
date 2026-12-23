// Gallery initializer.
// Creates the renderer, scene, lights, displays, and camera choreography for a
// room. Returns a destroy() handle for cleanup.

import * as THREE from 'three';
import { buildRoom, hangDisplay, createSceneResources, disposeSceneResources } from './scene';
import { layoutRoom, type Surface } from './layout';
import { setupCameraChoreography } from './choreography';
import type { ResolvedRoom } from '~/types';

export interface GalleryHandle {
  destroy(): void;
}

// Phones visit each painting full-screen; matches the overlay's `md` breakpoint.
const phone = window.matchMedia('(max-width: 767px)');
const currentMode = () => (phone.matches ? 'mobile' : 'desktop');

export function initGallery(
  canvas: HTMLCanvasElement,
  scrollContainer: HTMLElement,
  room: ResolvedRoom
): GalleryHandle {
  const layout = layoutRoom(room);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  // Cap DPR — phones report 3x+, which quadruples the fragment load for no
  // visible gain on a scene this soft.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  // No shadow maps and only a handful of real lights — the spotlight pools,
  // floor spill and ceiling fixtures are faked with additive quads in scene.ts,
  // so the fragment shader stays light enough for mobile.

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x17150f);
  scene.fog = new THREE.Fog(0x17150f, 7, 34);

  // near/far kept tight (fog hides the far end well before 130 m anyway) so the
  // depth buffer keeps enough precision to avoid coplanar flicker down the room.
  const camera = new THREE.PerspectiveCamera(52, 1, 0.2, 130);

  const resources = createSceneResources();
  buildRoom(scene, layout.length, resources);
  const paintings = layout.displays.flatMap((d) => hangDisplay(scene, room.collection, d, resources));

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const tour = setupCameraChoreography(camera, layout, scrollContainer, currentMode());
  const ro = new ResizeObserver(() => {
    resize();
    tour.resize(currentMode());
  });
  ro.observe(canvas);

  // Click a painting → glide in to it; click anywhere else (or press Esc, or
  // scroll — handled in choreography) → pull back out. Not on phones, where the
  // tour already fits each painting to the screen.
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const onClick = (e: MouseEvent) => {
    if (phone.matches) return;
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(paintings, false)[0];
    tour.focus((hit?.object.userData.surface as Surface | undefined) ?? null);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') tour.focus(null);
  };
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  let rafId = 0;
  const tick = () => {
    tour.update();
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };
  tick();

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
      ro.disconnect();
      tour.kill();
      scene.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          const tex = (m as THREE.MeshBasicMaterial).map;
          if (tex) tex.dispose();
          m.dispose();
        }
      });
      disposeSceneResources(resources);
      renderer.dispose();
    }
  };
}
