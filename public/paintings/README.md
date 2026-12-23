# Paintings

Images live in one folder per collection, `public/paintings/<collection-id>/`. A record in `src/content/series/` refers to each by filename. See "Authoring content" in the [project README](../../README.md).

## Requirements

- **Format:** WebP or JPEG, sRGB
- **Size:** 1200–2500px on the long edge. Some Past Works are smaller because the artist's site has no larger file
- **Crop:** to the painting itself, in its true proportions
- **Name:** kebab-case after the artwork, e.g. `flying-over-the-jails.webp`, with a suffix for group members or panels, e.g. `happy-birds-sad-city-ghost.webp`

The artwork's ID is separate from the filename, so a file can be renamed by updating its `file` field.

## Aspect

Every image record needs `aspect`, the file's width divided by its height to three decimals:

```bash
magick identify -format '%[fx:w/h]' waiting.webp
```

`pnpm build` fails if a file is missing or its aspect is off by more than 1%.
