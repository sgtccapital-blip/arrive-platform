// =========================================================================
// HANGOUT PLATFORM — SHARED SEO TITLE & DESCRIPTION RULES
// Used by the client HeadManager models and the build-time prerenderer so the
// static HTML and the hydrated page always agree.
// Google shows roughly 60 title characters and 155 description characters.
// =========================================================================

export const BRAND = 'HANGOUT';
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

// Append the brand only when it still fits; a complete title beats a cut brand.
export const withBrand = (base, max = TITLE_MAX) => {
  const clean = String(base || '').replace(/\s*\|\s*(HangOut|HANGOUT)( Panam[aá])?\s*$/i, '').trim();
  const branded = `${clean} | ${BRAND}`;
  return branded.length <= max ? branded : clean;
};

// Cut long descriptions at a word boundary.
export const clampDescription = (text, max = DESCRIPTION_MAX) => {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const atWord = cut.lastIndexOf(' ') > max * 0.6 ? cut.slice(0, cut.lastIndexOf(' ')) : cut;
  return atWord.replace(/[\s,;:.\-–—•|]+$/, '') + '…';
};

// "Furia Club & Restaurant" -> "Furia Club" when the word would repeat.
const withoutRestaurantSuffix = (name) => String(name || '').replace(/\s*&\s*Restaurant$/i, '');

export const venueTitleEn = (venue) =>
  withBrand(`${venue.name}, ${venue.area || 'Panama City'}: menu, events & VIP`);

export const restaurantTitle = (venue, isEs) =>
  withBrand(
    isEs
      ? `${withoutRestaurantSuffix(venue.name)}: cena y cócteles en ${venue.area}`
      : `${withoutRestaurantSuffix(venue.name)}: dinner & cocktails in ${venue.area}`
  );

export const galleryTitle = (isEs) =>
  isEs ? 'Galería de fotos: noches HANGOUT y Hangout Girls' : 'Nightlife photo gallery & Hangout Girls | HANGOUT';
