// Build-time check that every photograph exists and hangs in its true proportions.
// Plain JS because the project does not otherwise need Node's type definitions.

import { readFile } from 'node:fs/promises';
import { imageMetadata } from 'astro/assets/utils';
import { imageUrl } from './catalogue';

/** @param {import('~/types').Collection} collection */
export async function checkImageFiles(collection) {
  const images = collection.artworks.flatMap((a) => (a.panels ? a.panels.flatMap((p) => p.images) : a.images));
  await Promise.all(images.map(async (image) => {
    const path = `public${imageUrl(collection, image)}`;
    const { width, height } = await imageMetadata(await readFile(path), path);
    if (image.width !== width) throw new Error(`[content] ${path}: width is ${image.width}, but the file is ${width}`);
    const actual = width / height;
    if (Math.abs(image.aspect / actual - 1) > 0.01) {
      throw new Error(`[content] ${path}: aspect is ${image.aspect}, but the file is ${actual.toFixed(3)}`);
    }
  }));
}
