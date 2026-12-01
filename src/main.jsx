import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AppProvider } from './context/AppContext';
import { parseRoute } from './router/routes';
import { preloadRouteView } from './router/routeViews';
import { initAnalytics } from './lib/analytics';
import './styles/pacha-stealth-icons.css';
import './styles/custom.css';
import './styles/gallery.css';
import './index.css';
import './styles/event-detail.css';
import './styles/guides.css';
import './styles/editorial.css';
import './styles/spacing.css'; // keep last: spacing system

const render = () => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <AppProvider>
        <App />
      </AppProvider>
    </React.StrictMode>
  );
};

initAnalytics();

// Keep the prerendered (SSG) HTML on screen until the current route's chunk
// is ready, then mount React in one pass — no blank flash, no layout shift.
preloadRouteView(parseRoute(window.location.pathname).type).then(render, render);
