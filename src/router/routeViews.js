// =========================================================================
// HANGOUT PLATFORM — CODE-SPLIT VIEWS & MODALS
// Each full-page view and heavy modal lives in its own chunk, so the home
// page (the main mobile entry point) only downloads what it renders.
// =========================================================================

import { lazyComponent, whenIdle } from './lazyComponent';

export const VenuePage = lazyComponent(() => import('../views/VenuePage'), 'VenuePage');
export const VenuesListPage = lazyComponent(() => import('../views/VenuesListPage'), 'VenuesListPage');
export const ConciergePage = lazyComponent(() => import('../views/ConciergePage'), 'ConciergePage');
export const BlogListPage = lazyComponent(() => import('../views/BlogListPage'), 'BlogListPage');
export const BlogPostPage = lazyComponent(() => import('../views/BlogPostPage'), 'BlogPostPage');
export const GuidesPage = lazyComponent(() => import('../views/GuidesPage'), 'GuidesPage');
export const DirectoryPage = lazyComponent(() => import('../views/DirectoryPage'), 'DirectoryPage');
export const InfoPage = lazyComponent(() => import('../views/InfoPage'), 'InfoPage');
export const GalleryPage = lazyComponent(() => import('../views/GalleryPage'), 'GalleryPage');

export const EventDetailModal = lazyComponent(() => import('../components/EventDetailModal'), 'EventDetailModal');
export const BookVipModal = lazyComponent(() => import('../components/BookVipModal'), 'BookVipModal');
export const MyPassesModal = lazyComponent(() => import('../components/MyPassesModal'), 'MyPassesModal');
export const CouponModal = lazyComponent(() => import('../components/CouponModal'), 'CouponModal');
export const AdminPanel = lazyComponent(() => import('../components/AdminPanel'), 'AdminPanel');

const VIEW_BY_ROUTE = {
  venue: VenuePage,
  venues_list: VenuesListPage,
  concierge: ConciergePage,
  blog_list: BlogListPage,
  blog_post: BlogPostPage,
  guides: GuidesPage,
  directory: DirectoryPage,
  info_page: InfoPage,
  gallery: GalleryPage,
  event: EventDetailModal
};

// Load the chunk the current URL needs before the first React render.
export const preloadRouteView = (routeType) => {
  const view = VIEW_BY_ROUTE[routeType];
  return view ? view.preload() : Promise.resolve();
};

// Warm the chunks users open most from the home page once the page is idle,
// so tapping an event or "Book VIP" feels instant on mobile networks.
export const prefetchCommonChunks = () => {
  whenIdle(() => {
    EventDetailModal.preload().catch(() => {});
    BookVipModal.preload().catch(() => {});
  });
};
