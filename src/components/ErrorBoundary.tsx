import { Component, type ErrorInfo, type ReactNode } from 'react';
import { t } from '../lib/i18n';
import { loadPreferences } from '../lib/storage';
import type { LanguageCode } from '../types/app';

export interface ErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
  scope?: 'root' | 'routes';
}

interface ErrorBoundaryState {
  hasError: boolean;
}

function getSafeLanguage(): LanguageCode {
  try {
    return loadPreferences().language || 'en';
  } catch {
    return 'en';
  }
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Deliberately never clears or modifies localStorage / user data on UI crash.
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && this.props.resetKey !== prevProps.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const lang = getSafeLanguage();
    const isRoot = this.props.scope === 'root';

    return (
      <div
        role="alert"
        className={
          isRoot
            ? 'min-h-screen flex items-center justify-center p-6 bg-[var(--color-paper,#f6f1e7)] text-[var(--color-ink,#1c1b18)]'
            : 'container-x py-12'
        }
      >
        <div className="panel p-6 sm:p-8 max-w-lg mx-auto space-y-4">
          <h1 className="type-lg">{t('errorBoundary.title', lang)}</h1>
          <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
            {t('errorBoundary.desc', lang)}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary py-2 px-4 text-xs"
            >
              {t('errorBoundary.reload', lang)}
            </button>
            <a href="/" className="btn-ghost py-2 px-4 text-xs">
              {t('errorBoundary.home', lang)}
            </a>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
