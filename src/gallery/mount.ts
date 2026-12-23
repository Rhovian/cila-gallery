// One work on the wall of a room: picture, mat or gap, frame, and its shadows.
//
// Nothing here is lit by the scene's lights. Each facet is shaded once, when
// built, as if by a lamp above and to the left, so frames catch the light alike
// on both walls, keep their finish, and cost a phone almost nothing.

import * as THREE from 'three';
import type { Collection } from '~/types';
import { copiesOf, copyUrl } from '~/content/catalogue';
import type { Surface } from './layout';

const LAMP = new THREE.Vector3(-0.35, 0.65, 0.7).normalize();
const CANVAS_EDGE = '#d8ccb6';

export interface MountResources {
  plain: THREE.MeshBasicMaterial;
  wood: THREE.MeshBasicMaterial;
  /** Thrown on the wall by the work, and on the picture by its frame. */
  cast: THREE.MeshBasicMaterial;
  recess: THREE.MeshBasicMaterial;
}

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createMountResources(): MountResources {
  // Pale streaks along the rail, multiplied by the finish.
  const grain = canvasTexture(512, 64, (ctx) => {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(60,35,15,${0.04 + Math.random() * 0.12})`;
      const [x, y, length, thickness] = [Math.random() * 512, Math.random() * 64, 120 + Math.random() * 390, 0.5 + Math.random() * 1.5];
      for (const start of [x, x - 512]) ctx.fillRect(start, y, length, thickness); // carries over where it repeats
    }
  });
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.anisotropy = 4;
  // The solid part is the middle half, so a quad twice the work's size fits it.
  const cast = canvasTexture(256, 256, (ctx) => {
    ctx.shadowOffsetX = 256; // draw only the shadow, of a square off the canvas
    for (const [blur, color] of [[8, '#1c1208aa'], [40, '#1c120899']] as const) {
      ctx.shadowBlur = blur;
      ctx.shadowColor = color;
      ctx.fillRect(64 - 256, 64, 128, 128);
    }
  });
  const recess = canvasTexture(256, 256, (ctx) => {
    ctx.shadowColor = '#1c1208';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 1.5;
    ctx.shadowOffsetY = 2.5;
    ctx.rect(-20, -20, 296, 296);
    ctx.rect(0, 0, 256, 256);
    ctx.fill('evenodd');
  });
  const shadow = { transparent: true, depthWrite: false };
  return {
    plain: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    wood: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, map: grain }),
    cast: new THREE.MeshBasicMaterial({ ...shadow, map: cast }),
    recess: new THREE.MeshBasicMaterial({ ...shadow, map: recess, opacity: 0.5 })
  };
}

/**
 * Carry a profile round a rectangle, with mitred corners. The profile runs from
 * the inside out, as [distance outside the rectangle, distance off the wall].
 * By hand because ExtrudeGeometry's `extrudePath` turns corners on smoothed
 * Frenet frames, and its `bevel` gives no grain direction.
 * https://threejs.org/docs/#api/en/geometries/ExtrudeGeometry
 */
function moulding(width: number, height: number, profile: [number, number][], finish: string): THREE.BufferGeometry {
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;
  const positions: number[] = [];
  const uvs: number[] = [];
  corners.forEach((from, side) => {
    const to = corners[(side + 1) % 4]!;
    profile.slice(1).forEach((outer, i) => {
      const inner = profile[i]!;
      for (const [[sx, sy], [out, z]] of [[from, inner], [from, outer], [to, outer], [from, inner], [to, outer], [to, inner]] as const) {
        const [x, y] = [sx * (width / 2 + out), sy * (height / 2 + out)];
        positions.push(x, y, z);
        uvs.push(side % 2 ? y : x, (out + z) * 8 + side * 0.3);
      }
    });
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  const normals = geometry.getAttribute('normal');
  const colors: number[] = [];
  for (let i = 0; i < normals.count; i++) {
    const facing = Math.max(0, new THREE.Vector3().fromBufferAttribute(normals, i).dot(LAMP));
    // A little sheen too, or black would show no form.
    const { r, g, b } = new THREE.Color(finish).multiplyScalar(0.45 + 0.62 * facing).addScalar(0.03 * facing ** 6);
    colors.push(r, g, b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

/** `group` faces +z, with its back at z = 0; `picture` is the part to click. */
export function mountWork(collection: Collection, surface: Surface, res: MountResources, unitPlane: THREE.PlaneGeometry) {
  const { width, height, image, mount } = surface;
  const { finish, wood, face, gap, gapColor, rim, depth, rise, edges } = mount;
  const group = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  };
  const sweep = (profile: [number, number][], color: string, material = res.plain) =>
    add(moulding(width, height, profile, color), material);

  const cast = add(unitPlane, res.cast);
  cast.scale.set((width + rim * 2) * 2, (height + rim * 2) * 2, 1);
  cast.position.set(depth * 0.5, -depth, 0);

  // The photograph, unlit and not tone mapped: its own colours, as on the page.
  const map = new THREE.TextureLoader().load(copyUrl(collection, image, copiesOf(image).at(-1)!));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const picture = add(unitPlane, new THREE.MeshBasicMaterial({ map, toneMapped: false }));
  picture.scale.set(width, height, 1);
  picture.position.z = rise;
  picture.userData = { surface };
  if (edges) sweep([[0, rise], [0, 0]], CANVAS_EDGE);

  if (finish) {
    const lip = gap * 0.06; // the bevelled opening of a mat
    if (gap) sweep(edges ? [[0, depth * 0.2], [gap, depth * 0.2]] : [[0, rise], [lip, rise + lip], [gap, rise + lip]], gapColor);
    const bevel = Math.min(face, depth) * 0.2;
    sweep([
      [gap, 0], [gap, depth - bevel], [gap + bevel, depth], [rim - bevel, depth], [rim, depth - bevel], [rim, 0]
    ], finish, wood ? res.wood : res.plain);
    if (!edges) {
      const recess = add(unitPlane, res.recess);
      recess.scale.set(width + gap * 2, height + gap * 2, 1);
      recess.position.z = rise + lip + 0.002;
    }
  }
  return { group, picture };
}
