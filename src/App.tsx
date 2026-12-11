import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import { t } from './lib/i18n';
import { useAppLanguage } from './lib/useLanguage';

const HomePage = lazy(() => import('./pages/HomePage'));

const CoursesPage = lazy(() => import('./pages/CoursesPage'));
const CourseDetailPage = lazy(() => import('./pages/CourseDetailPage'));
const CourseComparePage = lazy(() => import('./pages/CourseComparePage'));
const LearnPage = lazy(() => import('./pages/LearnPage'));
const MyClassPage = lazy(() => import('./pages/MyClassPage'));
const MyLearningPage = lazy(() => import('./pages/MyLearningPage'));
const PlannerPage = lazy(() => import('./pages/PlannerPage'));
const SarthiTutorPage = lazy(() => import('./pages/SarthiTutorPage'));
const CoachPage = lazy(() => import('./pages/CoachPage'));
const MentorPage = lazy(() => import('./pages/MentorPage'));
const MentorDetailPage = lazy(() => import('./pages/MentorDetailPage'));
const HelperPage = lazy(() => import('./pages/HelperPage'));
const HelpPage = lazy(() => import('./pages/HelpPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const AuthCallbackPage = lazy(() => import('./pages/AuthCallbackPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const GuardianConfirmPage = lazy(() => import('./pages/GuardianConfirmPage'));

function RouteLoader() {
  const language = useAppLanguage();
  return (
    <div className="container-x py-12">
      <div className="panel p-6 text-sm text-[var(--color-ink-soft)]">
        {t('common.loading', language)}
      </div>
    </div>
  );
}

function RoutedViews() {
  const location = useLocation();
  return (
    <ErrorBoundary resetKey={location.pathname} scope="routes">
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/compare" element={<CourseComparePage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="/learn/:slug" element={<LearnPage />} />
          <Route path="/my-class" element={<MyClassPage />} />
          <Route path="/my-learning" element={<MyLearningPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/sarthi" element={<SarthiTutorPage />} />
          <Route path="/coach" element={<CoachPage />} />
          <Route path="/mentor" element={<MentorPage />} />
          <Route path="/mentor/:slug" element={<MentorDetailPage />} />
          <Route path="/helper" element={<HelperPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/guardian/confirm" element={<GuardianConfirmPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  const [, setI18nRevision] = useState(0);

  useEffect(() => {
    const onLoaded = () => setI18nRevision((rev) => rev + 1);
    window.addEventListener('swayam:i18n-loaded', onLoaded);
    return () => window.removeEventListener('swayam:i18n-loaded', onLoaded);
  }, []);

  return (
    <BrowserRouter>
      <Layout>
        <RoutedViews />
      </Layout>
    </BrowserRouter>
  );
}
