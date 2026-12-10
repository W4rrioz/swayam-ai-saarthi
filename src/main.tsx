import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/index.css';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { initOptionalAnalytics } from './lib/analytics';
import { applyPreferencesToDom, loadPreferences, runMigrations } from './lib/storage';

runMigrations();
applyPreferencesToDom(loadPreferences());
initOptionalAnalytics();

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary scope="root">
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
}
