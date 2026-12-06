import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import CourseComparePage from './pages/CourseComparePage';
import LearnPage from './pages/LearnPage';
import MyClassPage from './pages/MyClassPage';
import MyLearningPage from './pages/MyLearningPage';
import PlannerPage from './pages/PlannerPage';
import SarthiTutorPage from './pages/SarthiTutorPage';
import CoachPage from './pages/CoachPage';
import MentorPage from './pages/MentorPage';
import MentorDetailPage from './pages/MentorDetailPage';
import HelperPage from './pages/HelperPage';
import SearchPage from './pages/SearchPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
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
          <Route path="/search" element={<SearchPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
