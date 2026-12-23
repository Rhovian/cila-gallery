// Smaller copies of every photograph, and a JPEG of each for sharing, made at build
// time. By hand because Astro's `<Image>` leaves files in public/ as they are.
// https://docs.astro.build/en/guides/images/#where-to-store-images

import sharp from 'sharp';
import { collections } from '~/content';
import { copiesOf, copyUrl, imageUrl, surfacesOf } from '~/content/catalogue';

export const getStaticPaths = () =>
  collections.flatMap((collection) => collection.artworks.flatMap(surfacesOf).flatMap(({ image }) =>
    [...copiesOf(image), /** @type {const} */ ('share')].map((size) => ({
      params: { path: copyUrl(collection, image, size).replace('/paintings/', '') },
      props: { file: `public${imageUrl(collection, image)}`, size }
    }))));

/** @type {import('astro').APIRoute} */
export const GET = async ({ props: { file, size } }) => {
  const copy = sharp(file).resize({ width: size === 'share' ? 1200 : size, withoutEnlargement: true });
  return new Response(await (size === 'share' ? copy.jpeg({ quality: 82 }) : copy.webp({ quality: 82 })).toBuffer(), {
    headers: { 'Content-Type': size === 'share' ? 'image/jpeg' : 'image/webp' } // for `astro dev`
  });
};
