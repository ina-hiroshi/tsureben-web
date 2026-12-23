import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { AuthProvider, useAuth } from './contexts/AuthContext';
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
import PageLoadBoundary from './components/PageLoadBoundary';
import { lazyPage } from './utils/lazyPage';

function createPage(pageId, load) {
  let pending;
  const preload = () => {
    pending ??= load().catch((error) => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
  const loadPage = lazyPage(pageId, preload);
  const createLazyComponent = (retry = false) => lazy(() => loadPage({ retry }).catch((error) => {
    error.reset = (retry = false) => { LazyComponent = createLazyComponent(retry); };
    throw error;
  }));
  let LazyComponent = createLazyComponent();

  function Page() {
    return <LazyComponent />;
  }

  Page.preload = preload;
  return Page;
}

const PrivacyPolicyPage = createPage('PrivacyPolicyPage', () => import('./pages/PrivacyPolicyPage'));
const OAuthCallback = createPage('OAuthCallback', () => import('./pages/OAuthCallback'));
const Home = createPage('Home', () => import('./pages/Home'));
const StudyPlanPage = createPage('StudyPlanPage', () => import('./pages/StudyPlanPage'));
const StudyTimerPage = createPage('StudyTimerPage', () => import('./pages/StudyTimerPage'));
const StudyRecordPage = createPage('StudyRecordPage', () => import('./pages/StudyRecordPage'));
const TureBenMatePage = createPage('TureBenMatePage', () => import('./pages/TureBenMatePage'));
const MateInvitePage = createPage('MateInvitePage', () => import('./pages/MateInvitePage'));
const SettingsPage = createPage('SettingsPage', () => import('./pages/SettingsPage'));
const SchoolOnboardingPage = createPage('SchoolOnboardingPage', () => import('./pages/SchoolOnboardingPage'));
const AdminPage = createPage('AdminPage', () => import('./pages/AdminPage'));
const AdminTeacherCommentsPage = createPage('AdminTeacherCommentsPage', () => import('./pages/AdminTeacherCommentsPage'));
const TeacherStudentReviewPage = createPage('TeacherStudentReviewPage', () => import('./pages/TeacherStudentReviewPage'));
const TeacherLivePresencePage = createPage('TeacherLivePresencePage', () => import('./pages/TeacherLivePresencePage'));
const TeacherStudentStatusPage = createPage('TeacherStudentStatusPage', () => import('./pages/TeacherStudentStatusPage'));
const StudentFeedbackPage = createPage('StudentFeedbackPage', () => import('./pages/StudentFeedbackPage'));
const PricingPage = createPage('PricingPage', () => import('./pages/PricingPage'));
const ForSchoolsPage = createPage('ForSchoolsPage', () => import('./pages/ForSchoolsPage'));
const BillingSuccessPage = createPage('BillingSuccessPage', () => import('./pages/BillingSuccessPage'));

const PRELOAD_PAGES = [Home, StudyTimerPage, StudyPlanPage, StudyRecordPage, TureBenMatePage];

function AppLayout() {
  const { uid, loading } = useAuth();
  useEffect(() => {
    if (loading || !uid || navigator.connection?.saveData) return;
    const preload = () => {
      for (const Page of PRELOAD_PAGES) void Page.preload().catch(() => {});
    };
    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(preload);
      return () => window.cancelIdleCallback(idleId);
    }
    const timeoutId = window.setTimeout(preload, 0);
    return () => window.clearTimeout(timeoutId);
  }, [uid, loading]);


  usePlanNotificationSync();

  return (
    <>
      <DemoSettingsAccessSync />
      <AppleStudentRegistrationSync />
      <StudyTimerStalePrompt />
      <InAppReviewPrompt />
      <PageLoadBoundary>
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
      </PageLoadBoundary>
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
