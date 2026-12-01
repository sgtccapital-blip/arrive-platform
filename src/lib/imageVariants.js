// Shared contract between the <Img> component (browser) and
// scripts/optimize-images.mjs (build). Both must agree on which files get
// responsive WebP variants and how those variants are named, otherwise the
// browser would request files that were never generated.

export const VARIANT_WIDTHS = [400, 800, 1200, 1600];

// Only local, still raster images under /images/. Animated files (gifs/) and
// vector/already-tiny formats are served as-is.
const ELIGIBLE = /^\/images\/(?!gifs\/)[^?#]+\.(jpe?g|png|webp)$/i;

export const hasVariants = (src) => typeof src === 'string' && ELIGIBLE.test(src);

// /images/venues/furia/cover.jpg -> /images/venues/furia/cover.jpg.800w.webp
export const variantPath = (src, width) => `${src}.${width}w.webp`;

export const variantSrcSet = (src) =>
  VARIANT_WIDTHS.map((w) => `${variantPath(src, w)} ${w}w`).join(', ');
