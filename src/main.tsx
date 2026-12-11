import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/index.css';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { initOptionalAnalytics } from './lib/analytics';
import { ensureLanguageLoaded } from './lib/i18nTranslations';
import { applyPreferencesToDom, loadPreferences, runMigrations } from './lib/storage';

runMigrations();
const initialPrefs = loadPreferences();
applyPreferencesToDom(initialPrefs);
initOptionalAnalytics();

async function bootstrap() {
  try {
    await ensureLanguageLoaded(initialPrefs.language);
  } catch {
    // Offline/missing language chunk gracefully falls back to English/Hindi inline strings.
  }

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
}

void bootstrap();
