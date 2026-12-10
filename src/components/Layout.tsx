import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Compass,
  GraduationCap,
  Home,
  Laptop,
  Menu,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  TrendingUp,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppPreferences, LanguageCode } from '../types/app';
import { focusMainHeading } from '../lib/a11y';
import { AUTH_CHANGED_EVENT, getAccountSessionSnapshot } from '../lib/auth';
import { SUPPORTED_LANGUAGES, t } from '../lib/i18n';
import { isAccountsEnabled } from '../lib/supabase';
import {
  applyPreferencesToDom,
  loadPreferences,
  savePreferences,
} from '../lib/storage';
import { announcePage, stopSpeaking } from '../lib/voice';
import AskSarthiFab from './AskSarthiFab';
import { FirstLoginSyncBanner, SyncStatusChip } from './SyncStatusBar';
import VoiceGuideBar from './VoiceGuideBar';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
  matchPrefix?: boolean;
}

function getRouteSummary(pathname: string): { title: string; announcement: string } {
  if (pathname === '/') {
    return {
      title: 'स्वYAM — Free AI Study Companion & Skill Learning',
      announcement: 'Home page. Free AI study companion for Class 8 to 12 and practical skills.',
    };
  }
  if (pathname.startsWith('/my-class')) {
    return {
      title: 'Class 8–12 Study Hub — स्वYAM',
      announcement: 'Class 8 to 12 Study Hub. Pick your class, subject, chapter videos, and quizzes.',
    };
  }
  if (pathname.startsWith('/sarthi')) {
    return {
      title: 'Sarthi AI Tutor — स्वYAM',
      announcement: 'Sarthi AI Tutor with step-by-step animated chalkboard and chapter practice.',
    };
  }
  if (pathname.startsWith('/courses')) {
    return {
      title: 'Free Skill Courses — स्वYAM',
      announcement: 'Explore curated skill courses across technology, trades, business, and exams.',
    };
  }
  if (pathname.startsWith('/learn')) {
    return {
      title: 'Course Player — स्वYAM',
      announcement: 'Course lesson player with notes, bookmarks, and progress tracking.',
    };
  }
  if (pathname.startsWith('/coach')) {
    return {
      title: 'AI Study & Career Coach — स्वYAM',
      announcement: 'AI Study and Career Coach. Build a personalized weekly plan from your marks.',
    };
  }
  if (pathname.startsWith('/mentor')) {
    return {
      title: 'Self-Paced Skill Mentor — स्वYAM',
      announcement: 'Self-Paced Skill Mentor. Follow guided practice modules with Socratic help.',
    };
  }
  if (pathname.startsWith('/my-learning')) {
    return {
      title: 'My Learning & Progress — स्वYAM',
      announcement: 'My Learning tracker with saved courses, assessments, badges, and mistakes notebook.',
    };
  }
  if (pathname.startsWith('/planner')) {
    return {
      title: 'Exam Study Planner — स्वYAM',
      announcement: 'Exam Study and Timetable Planner for Class 8 to 12.',
    };
  }
  if (pathname.startsWith('/helper')) {
    return {
      title: 'Cyber-Café Helper Mode — स्वYAM',
      announcement: 'Cyber-Café Helper Mode for shared computers and instant learner session resets.',
    };
  }
  if (pathname.startsWith('/search')) {
    return {
      title: 'Search — स्वYAM',
      announcement: 'Search across courses, Class 8 to 12 chapters, and skill mentors.',
    };
  }
  if (pathname.startsWith('/settings')) {
    return {
      title: 'Settings & Accessibility — स्वYAM',
      announcement: 'Settings for theme, language, voice guidance, and accessibility.',
    };
  }
  if (pathname.startsWith('/help') && !pathname.startsWith('/helper')) {
    return {
      title: 'Student Support & Helplines — स्वYAM',
      announcement: 'Student Support and Helplines page with free confidential India helpline numbers.',
    };
  }
  if (pathname.startsWith('/privacy')) {
    return {
      title: 'Privacy Policy — स्वYAM',
      announcement: 'Privacy Policy explaining on-device storage, AI data handling, and parent controls.',
    };
  }
  if (pathname.startsWith('/terms')) {
    return {
      title: 'Terms of Use — स्वYAM',
      announcement: 'Terms of Use covering AI limits, sample data notice, and acceptable use.',
    };
  }
  if (pathname.startsWith('/about')) {
    return {
      title: 'About — स्वYAM',
      announcement: 'About the independent स्वYAM educational project.',
    };
  }
  if (pathname.startsWith('/signup')) {
    return {
      title: 'Create Account — स्वYAM',
      announcement: 'Optional account sign-up for स्वYAM.',
    };
  }
  if (pathname.startsWith('/login')) {
    return {
      title: 'Sign in — स्वYAM',
      announcement: 'Sign in to your स्वYAM account.',
    };
  }
  if (pathname.startsWith('/account')) {
    return {
      title: 'Account — स्वYAM',
      announcement: 'Manage your optional स्वYAM account, sync, export, and consents.',
    };
  }
  if (pathname.startsWith('/reset-password')) {
    return {
      title: 'Reset Password — स्वYAM',
      announcement: 'Reset password for your स्वYAM account.',
    };
  }
  if (pathname.startsWith('/auth/callback')) {
    return {
      title: 'Account Verification — स्वYAM',
      announcement: 'Finishing account email check.',
    };
  }
  if (pathname.startsWith('/guardian/confirm')) {
    return {
      title: 'Guardian Consent — स्वYAM',
      announcement: 'Parent or guardian consent confirmation page.',
    };
  }
  return {
    title: 'स्वYAM — Free AI Study Companion',
    announcement: 'स्वYAM learning platform.',
  };
}

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [prefs, setPrefs] = useState<AppPreferences>(() => loadPreferences());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const accountsOn = isAccountsEnabled();
  const [accountBadge, setAccountBadge] = useState<{ signedIn: boolean; label: string | null }>({
    signedIn: false,
    label: null,
  });
  const mainRef = useRef<HTMLElement | null>(null);
  const prevPathnameRef = useRef<string | null>(null);

  useEffect(() => {
    const sync = () => setPrefs(loadPreferences());
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
    };
  }, []);

  useEffect(() => {
    if (!accountsOn) return;
    let active = true;
    const refreshAccount = () => {
      getAccountSessionSnapshot()
        .then((snap) => {
          if (!active) return;
          setAccountBadge({
            signedIn: snap.signedIn,
            label: snap.profile?.nickname ?? null,
          });
        })
        .catch(() => {
          if (active) setAccountBadge({ signedIn: false, label: null });
        });
    };
    refreshAccount();
    window.addEventListener(AUTH_CHANGED_EVENT, refreshAccount);
    window.addEventListener('swayam:session-reset', refreshAccount);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, refreshAccount);
      window.removeEventListener('swayam:session-reset', refreshAccount);
    };
  }, [accountsOn]);

  useEffect(() => {
    applyPreferencesToDom(prefs);
  }, [prefs]);

  const routeMeta = useMemo(() => getRouteSummary(location.pathname), [location.pathname]);

  useEffect(() => {
    document.title = routeMeta.title;
    setMobileMenuOpen(false);
    if (prefs.voiceGuidance) {
      announcePage(routeMeta.announcement, prefs.language, true);
    }

    const prevPath = prevPathnameRef.current;
    prevPathnameRef.current = location.pathname;

    // Avoid stealing focus on initial page load; move focus to <h1> on route changes.
    if (prevPath === null || prevPath === location.pathname) {
      return;
    }

    window.scrollTo({ top: 0, behavior: prefs.reducedMotion ? 'auto' : 'smooth' });

    let observer: MutationObserver | null = null;
    let fallbackTimer: number | null = null;
    const rafId = window.requestAnimationFrame(() => {
      if (focusMainHeading(mainRef.current)) return;

      const mainEl = mainRef.current;
      if (!mainEl) return;

      // Lazy route chunks render <RouteLoader /> first while Suspense resolves.
      if (typeof MutationObserver !== 'undefined') {
        observer = new MutationObserver(() => {
          if (focusMainHeading(mainEl)) {
            observer?.disconnect();
            observer = null;
            if (fallbackTimer !== null) {
              window.clearTimeout(fallbackTimer);
              fallbackTimer = null;
            }
          }
        });
        observer.observe(mainEl, { childList: true, subtree: true });
      }

      fallbackTimer = window.setTimeout(() => {
        observer?.disconnect();
        observer = null;
        if (!focusMainHeading(mainEl)) {
          mainEl.focus({ preventScroll: true });
        }
      }, 4000);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
    };
  }, [location.pathname, routeMeta.title, routeMeta.announcement, prefs.voiceGuidance, prefs.language, prefs.reducedMotion]);

  const updatePref = (patch: Partial<AppPreferences>) => {
    const next = savePreferences(patch);
    setPrefs(next);
  };

  const toggleTheme = () => {
    updatePref({ themeMode: prefs.themeMode === 'millennial' ? 'genz' : 'millennial' });
  };

  const toggleVoiceGuidance = () => {
    if (prefs.voiceGuidance) {
      stopSpeaking();
    }
    updatePref({ voiceGuidance: !prefs.voiceGuidance });
  };

  const primaryNav: NavItem[] = [
    { to: '/', label: t('nav.home', prefs.language), icon: Home, matchPrefix: false },
    { to: '/my-class', label: 'My Class', icon: GraduationCap, matchPrefix: true },
    { to: '/sarthi', label: 'Sarthi Tutor', icon: Sparkles, matchPrefix: true },
    { to: '/courses', label: t('nav.courses', prefs.language), icon: BookOpen, matchPrefix: true },
    { to: '/coach', label: t('nav.coach', prefs.language), icon: Compass, matchPrefix: true },
    { to: '/mentor', label: t('nav.mentor', prefs.language), icon: UserCheck, matchPrefix: true },
    { to: '/my-learning', label: t('nav.myLearning', prefs.language), icon: TrendingUp, matchPrefix: true },
    { to: '/planner', label: t('nav.planner', prefs.language), icon: Calendar, matchPrefix: true },
    { to: '/helper', label: 'Helper', icon: Laptop, matchPrefix: true },
    { to: '/search', label: 'Search', icon: Search, matchPrefix: true },
    { to: '/settings', label: t('nav.settings', prefs.language), icon: Settings, matchPrefix: true },
  ];

  const isNavActive = (item: NavItem) => {
    if (!item.matchPrefix) return location.pathname === item.to;
    if (item.to === '/courses') {
      return location.pathname.startsWith('/courses') || location.pathname.startsWith('/learn');
    }
    return location.pathname.startsWith(item.to);
  };

  const hideFab = location.pathname.startsWith('/sarthi');

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
      <a href="#main-content" className="skip-link">
        {t('a11y.skipToMain', prefs.language)}
      </a>

      {/* Sticky Top Nav-Island */}
      <header className="sticky top-0 z-40 pt-3 pb-2 pointer-events-none">
        <div className="container-x pointer-events-auto">
          <nav
            aria-label="Primary Navigation"
            className="nav-island px-3 py-2 flex items-center justify-between gap-2"
          >
            {/* Brand */}
            <Link
              to="/"
              className="flex items-center gap-2 shrink-0 pl-1.5 pr-2 py-1 rounded-full hover:bg-[var(--color-ink)]/5 transition-colors"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--color-saffron-500)] text-[var(--color-on-accent)] font-bold text-sm">
                स्व
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-[var(--color-ink)]">
                स्व<span className="text-[var(--color-saffron-500)]">YAM</span>
              </span>
            </Link>

            {/* Desktop Primary Links */}
            <div className="hidden xl:flex items-center gap-0.5 overflow-x-auto py-1">
              {primaryNav.map((item) => {
                const active = isNavActive(item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    data-active={active ? 'true' : 'false'}
                    className="nav-link text-[13px] px-2.5 h-9"
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            {/* Quick Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {accountsOn && <SyncStatusChip language={prefs.language} />}
              {accountsOn && (
                <Link
                  to={accountBadge.signedIn ? '/account' : '/login'}
                  className="nav-link h-9 px-2.5 text-xs border border-[var(--color-ink-line)] bg-[var(--color-paper)]"
                >
                  {accountBadge.signedIn
                    ? accountBadge.label || t('nav.account', prefs.language)
                    : t('nav.signIn', prefs.language)}
                </Link>
              )}
              {/* Language Quick Picker */}
              <select
                aria-label="Select Language"
                value={prefs.language}
                onChange={(e) => updatePref({ language: e.target.value as LanguageCode })}
                className="h-9 rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper)] px-2.5 text-xs font-medium text-[var(--color-ink)] cursor-pointer max-w-[105px]"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </select>

              {/* Theme Toggle (Millennial / GenZ) */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch theme (current: ${prefs.themeMode})`}
                title={
                  prefs.themeMode === 'millennial'
                    ? 'Switch to Gen Z Dark Poster mode'
                    : 'Switch to Millennial Warm Paper mode'
                }
                className="inline-flex items-center gap-1.5 h-9 rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper)] px-2.5 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-saffron-400)] cursor-pointer"
              >
                {prefs.themeMode === 'genz' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[var(--color-marigold)]" />
                    <span className="hidden sm:inline">GenZ</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[var(--color-saffron-500)]" />
                    <span className="hidden sm:inline">Paper</span>
                  </>
                )}
              </button>

              {/* Voice Guidance Toggle */}
              <button
                type="button"
                onClick={toggleVoiceGuidance}
                aria-pressed={prefs.voiceGuidance}
                aria-label="Toggle Voice Guidance"
                title={prefs.voiceGuidance ? 'Turn off Voice Guidance' : 'Turn on Voice Guidance'}
                className={`nav-icon h-9 w-9 border cursor-pointer ${
                  prefs.voiceGuidance
                    ? 'border-[var(--color-saffron-500)] bg-[var(--color-saffron-500)] text-[var(--color-on-accent)] hover:bg-[var(--color-saffron-600)] hover:text-[var(--color-on-accent)]'
                    : 'border-[var(--color-ink-line)] bg-[var(--color-paper)]'
                }`}
              >
                {prefs.voiceGuidance ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>

              {/* Tablet/Mobile Menu Drawer Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle navigation menu"
                className="xl:hidden nav-icon h-9 w-9 border border-[var(--color-ink-line)] bg-[var(--color-paper)] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </nav>

          {/* Compact Nav Strip for md/lg screens */}
          {mobileMenuOpen && (
            <div className="xl:hidden mt-2 panel p-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {primaryNav.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[var(--color-saffron-50)] text-[var(--color-saffron-600)] font-semibold'
                        : 'text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-dim)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </header>

      <VoiceGuideBar
        enabled={prefs.voiceGuidance}
        language={prefs.language}
        pageTitle={routeMeta.title}
        onDisable={() => updatePref({ voiceGuidance: false })}
      />

      <main id="main-content" ref={mainRef} tabIndex={-1} className="flex-1 pb-20 lg:pb-8">
        {accountsOn && <FirstLoginSyncBanner language={prefs.language} />}
        {children}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[var(--color-ink-line)] bg-[var(--color-paper-dim)]/70 pb-20 lg:pb-8 pt-10">
        <div className="container-x grid gap-8 md:grid-cols-3">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--color-saffron-500)] text-[var(--color-on-accent)] font-bold text-xs">
                स्व
              </span>
              <span className="font-display text-lg font-bold">स्वYAM</span>
            </div>
            <p className="text-sm text-[var(--color-ink-soft)] max-w-sm">
              Free AI study companion for Class 8–12 students and practical skill learners across India.
            </p>
            <p className="datum">{t('common.noLogin', prefs.language)}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link to="/my-class" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              Class 8–12 Hub
            </Link>
            <Link to="/sarthi" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              Sarthi AI Tutor
            </Link>
            <Link to="/courses" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              Skill Courses
            </Link>
            <Link to="/coach" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              AI Study Coach
            </Link>
            <Link to="/mentor" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              Skill Mentor
            </Link>
            <Link to="/planner" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              Exam Planner
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm content-start">
            <Link to="/my-learning" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              My Learning
            </Link>
            <Link to="/search" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              Unified Search
            </Link>
            <Link to="/helper" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              Cyber-Café Helper Mode
            </Link>
            <Link to="/settings" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              Settings &amp; Accessibility
            </Link>
            <Link to="/help" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              {t('help.navLabel', prefs.language)}
            </Link>
            <Link to="/privacy" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              {t('footer.privacyLink', prefs.language)}
            </Link>
            <Link to="/terms" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              {t('footer.termsLink', prefs.language)}
            </Link>
            <Link to="/about" className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]">
              {t('footer.aboutLink', prefs.language)}
            </Link>
          </div>
        </div>
        <div className="container-x mt-6 pt-4 border-t border-[var(--color-ink-line)] text-xs text-[var(--color-ink-mute)] leading-relaxed">
          <p>{t('footer.affiliationNotice', prefs.language)}</p>
        </div>
      </footer>

      {/* Mobile Bottom Bar */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="bottom-bar fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-ink-line)] lg:hidden"
      >
        <div className="grid grid-cols-5 h-16">
          {[
            { to: '/', label: 'Home', icon: Home, exact: true },
            { to: '/my-class', label: 'Class 8–12', icon: GraduationCap, exact: false },
            { to: '/sarthi', label: 'Sarthi', icon: Sparkles, exact: false },
            { to: '/courses', label: 'Courses', icon: BookOpen, exact: false },
            { to: '/search', label: 'Search', icon: Search, exact: false },
          ].map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  active
                    ? 'text-[var(--color-saffron-600)] font-semibold'
                    : 'text-[var(--color-ink-soft)]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {!hideFab && <AskSarthiFab />}
    </div>
  );
}
