import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { AuthProvider } from './contexts/AuthContext';
import { StudentProfileProvider } from './contexts/StudentProfileContext';
import { AdProvider } from './contexts/AdContext';
import { StudyTimerProvider } from './contexts/StudyTimerContext';
import { UiFeedbackProvider } from './contexts/UiFeedbackContext';
import ProtectedRoute from './components/ProtectedRoute';
import { normalizeLocalhostOrigin } from './services/googleOAuth';
import Login from './pages/Login';
import TeacherRouteShell from './components/teacher/TeacherRouteShell';
import DemoSettingsAccessSync from './components/dev/DemoSettingsAccessSync';
import StudyTimerStalePrompt from './components/StudyTimerStalePrompt';
import { InAppReviewProvider } from './contexts/InAppReviewContext';
import InAppReviewPrompt from './components/InAppReviewPrompt';
import AppleStudentRegistrationSync from './components/AppleStudentRegistrationSync';
import { usePlanNotificationSync } from './hooks/usePlanNotificationSync';
import FullScreenLoader from './components/ui/FullScreenLoader';
import { lazyPage } from './utils/lazyPage';

const PrivacyPolicyPage = lazy(lazyPage('PrivacyPolicyPage', () => import('./pages/PrivacyPolicyPage')));
const OAuthCallback = lazy(lazyPage('OAuthCallback', () => import('./pages/OAuthCallback')));
const Home = lazy(lazyPage('Home', () => import('./pages/Home')));
const StudyPlanPage = lazy(lazyPage('StudyPlanPage', () => import('./pages/StudyPlanPage')));
const StudyTimerPage = lazy(lazyPage('StudyTimerPage', () => import('./pages/StudyTimerPage')));
const StudyRecordPage = lazy(lazyPage('StudyRecordPage', () => import('./pages/StudyRecordPage')));
const TureBenMatePage = lazy(lazyPage('TureBenMatePage', () => import('./pages/TureBenMatePage')));
const MateInvitePage = lazy(lazyPage('MateInvitePage', () => import('./pages/MateInvitePage')));
const SettingsPage = lazy(lazyPage('SettingsPage', () => import('./pages/SettingsPage')));
const SchoolOnboardingPage = lazy(lazyPage('SchoolOnboardingPage', () => import('./pages/SchoolOnboardingPage')));
const AdminPage = lazy(lazyPage('AdminPage', () => import('./pages/AdminPage')));
const AdminTeacherCommentsPage = lazy(lazyPage('AdminTeacherCommentsPage', () => import('./pages/AdminTeacherCommentsPage')));
const TeacherStudentReviewPage = lazy(lazyPage('TeacherStudentReviewPage', () => import('./pages/TeacherStudentReviewPage')));
const TeacherLivePresencePage = lazy(lazyPage('TeacherLivePresencePage', () => import('./pages/TeacherLivePresencePage')));
const TeacherStudentStatusPage = lazy(lazyPage('TeacherStudentStatusPage', () => import('./pages/TeacherStudentStatusPage')));
const StudentFeedbackPage = lazy(lazyPage('StudentFeedbackPage', () => import('./pages/StudentFeedbackPage')));
const PricingPage = lazy(lazyPage('PricingPage', () => import('./pages/PricingPage')));
const ForSchoolsPage = lazy(lazyPage('ForSchoolsPage', () => import('./pages/ForSchoolsPage')));
const BillingSuccessPage = lazy(lazyPage('BillingSuccessPage', () => import('./pages/BillingSuccessPage')));

function AppLayout() {
  usePlanNotificationSync();

  return (
    <>
      <DemoSettingsAccessSync />
      <AppleStudentRegistrationSync />
      <StudyTimerStalePrompt />
      <InAppReviewPrompt />
      <Suspense fallback={<FullScreenLoader label="読み込み中…" />}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/for-schools" element={<ForSchoolsPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/billing/success" element={<BillingSuccessPage />} />
          <Route path="/oauth-callback" element={<OAuthCallback />} />
          <Route path="/mate-invite/:token" element={<MateInvitePage />} />
          <Route
            path="/home"
            element={
              <ProtectedRoute blockSelfRegisteredOnWeb>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/studyplan"
            element={
              <ProtectedRoute blockSelfRegisteredOnWeb>
                <StudyPlanPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pomodoro"
            element={
              <ProtectedRoute blockSelfRegisteredOnWeb>
                <StudyTimerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/studyrecord"
            element={
              <ProtectedRoute blockSelfRegisteredOnWeb>
                <StudyRecordPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/turebenmate"
            element={
              <ProtectedRoute blockSelfRegisteredOnWeb>
                <TureBenMatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute blockSelfRegisteredOnWeb>
                <SchoolOnboardingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute blockSelfRegisteredOnWeb>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireSchoolAdmin>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/teacher-comments"
            element={
              <ProtectedRoute requireSchoolAdmin>
                <AdminTeacherCommentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher"
            element={
              <ProtectedRoute requireTeacher>
                <TeacherRouteShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="live" replace />} />
            <Route path="live" element={<TeacherLivePresencePage />} />
            <Route path="status" element={<TeacherStudentStatusPage />} />
            <Route path="students" element={<TeacherStudentReviewPage />} />
          </Route>
          <Route
            path="/feedback"
            element={
              <ProtectedRoute blockSelfRegisteredOnWeb>
                <StudentFeedbackPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </>
  );
}

function App() {
  useEffect(() => {
    normalizeLocalhostOrigin();
  }, []);

  // iOS の Google ログイン初期化。
  // codetrix プラグインの iOS 実装は load() が空で、initialize() を呼ばないと
  // 内部の GIDSignIn(googleSignIn) が nil のままになり、signIn 時に nil 強制
  // アンラップでクラッシュする。clientId/scopes は capacitor.config.json の
  // iosClientId から解決されるため、ネイティブブリッジ経由で初期化しておく。
  // （以前の external 指定 JS import 経由の init は解決失敗で機能しなかった）
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const GoogleAuth = window.Capacitor?.Plugins?.GoogleAuth;
    if (GoogleAuth?.initialize) {
      Promise.resolve(
        GoogleAuth.initialize({
          scopes: ['profile', 'email'],
          grantOfflineAccess: true,
        })
      ).catch((err) => console.error('GoogleAuth initialize error:', err));
    }
  }, []);

  return (
    <AuthProvider>
      <StudentProfileProvider>
      <AdProvider>
        <StudyTimerProvider>
          <UiFeedbackProvider>
            <Router>
              <InAppReviewProvider>
                <AppLayout />
              </InAppReviewProvider>
            </Router>
          </UiFeedbackProvider>
        </StudyTimerProvider>
      </AdProvider>
      </StudentProfileProvider>
    </AuthProvider>
  );
}

export default App;
