// =========================================================================
// HANGOUT PLATFORM — PRELOADABLE LAZY COMPONENTS
// Splits heavy views/modals into their own chunks. Once a chunk has been
// preloaded the component renders synchronously (no Suspense fallback), so
// the prerendered HTML is swapped for the real page without a blank flash.
// =========================================================================

import React, { lazy } from 'react';

export const lazyComponent = (loader, exportName = 'default') => {
  let Loaded = null;
  let pending = null;

  const load = () => {
    if (!pending) {
      pending = loader()
        .then((mod) => {
          Loaded = mod[exportName] || mod.default;
          return { default: Loaded };
        })
        .catch((err) => {
          pending = null; // allow retry after a network failure
          throw err;
        });
    }
    return pending;
  };

  const Lazy = lazy(load);

  const Component = (props) => (Loaded ? <Loaded {...props} /> : <Lazy {...props} />);
  Component.preload = load;
  return Component;
};

// Run work when the main thread is idle (falls back to a timeout on Safari).
export const whenIdle = (fn, timeout = 2500) => {
  if (typeof window === 'undefined') return;
  if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout });
  else window.setTimeout(fn, 1200);
};
