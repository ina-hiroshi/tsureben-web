import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import AppHeader from './AppHeader';
import AppSidebar from './AppSidebar';
import BottomTabBar from './BottomTabBar';
import StudyTimerMiniBar from '../StudyTimerMiniBar';
import AdBanner from '../AdBanner';
import { isAdBannerRoute } from '../../constants/adRoutes';
import { AD_BANNER_RESERVE_HEIGHT, useAdContext } from '../../contexts/AdContext';
import { useAdEligibility } from '../../hooks/useAdEligibility';
import { useStudyTimerOptional } from '../../contexts/StudyTimerContext';
import { isTeacherModePath } from '../../utils/navConfig';

const MAIN_WIDTH = {
  default: 'max-w-2xl mx-auto md:max-w-[1040px]',
  wide: 'max-w-2xl mx-auto md:max-w-none md:mx-0',
  narrow: 'max-w-2xl mx-auto md:max-w-xl md:mx-auto',
  settings: 'max-w-2xl mx-auto md:max-w-none md:mx-0 lg:max-w-6xl lg:mx-auto',
};

export default function PageLayout({
  children,
  showNav = true,
  className = '',
  contentWidth = 'default',
  title,
  showTitle = contentWidth !== 'wide',
}) {
  const mainWidthClass = MAIN_WIDTH[contentWidth] || MAIN_WIDTH.default;
  const location = useLocation();
  const { pathname } = location;
  const navigationType = useNavigationType();
  const timer = useStudyTimerOptional();
  const showTimerBar = showNav && timer?.isActive && pathname !== '/pomodoro';
  const { eligible: adEligible } = useAdEligibility();
  const { bannerHeight } = useAdContext() ?? {};
  const showAdSlot = adEligible && isAdBannerRoute(pathname);
  const adReservePx = showAdSlot ? bannerHeight > 0 ? bannerHeight : AD_BANNER_RESERVE_HEIGHT : 0;
  const teacherMode = isTeacherModePath(pathname);
  const adminPage = pathname === '/admin' || pathname.startsWith('/admin/');
  const showTabs = showNav && !teacherMode && !adminPage;

  // iOS anchors the banner to the bottom of the native safe area.
  const adOffset = `calc(${adReservePx}px + var(--safe-bottom))`;
  const mobileChrome = `calc(${showTabs ? 56 : 0}px + ${adOffset})`;
  useLayoutEffect(() => {
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--app-mobile-chrome', mobileChrome);
    return () => rootStyle.removeProperty('--app-mobile-chrome');
  }, [mobileChrome]);

  // 移った先のページは先頭から見せる。「戻る」と再読み込みでは、元の位置を残す。
  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <div
      className={`min-h-dvh flex flex-col md:flex-row bg-tsure-bg text-tsure-on-primary pb-[var(--bottom-chrome)] ${
        showAdSlot ? 'md:pb-[var(--app-ad-offset)]' : 'md:pb-0'
      } ${className}`}
      style={{ '--app-ad-offset': adOffset }}
    >
      {showNav && <AppSidebar />}
      <div className="flex-1 flex flex-col min-w-0">
        {showNav && (
          <div className={showTimerBar ? 'contents [&>header]:mb-0' : 'contents'}>
            <AppHeader />
          </div>
        )}
        {showTimerBar && <StudyTimerMiniBar timer={timer} />}
        <main
          className={`flex-1 w-full px-4 md:px-6 lg:px-8 pb-4 ${
            showNav
              ? `${showTimerBar ? 'pt-4' : 'pt-1'} ${teacherMode || adminPage ? 'md:pt-0' : 'md:pt-8'}`
              : 'pt-[calc(var(--safe-top)+1rem)] md:pt-8 flex flex-col justify-center sm:justify-start'
          } ${mainWidthClass}`}
        >
          {title && showTitle && <h1 className="mb-4 text-xl font-bold">{title}</h1>}
          {children}
        </main>
        {showTabs && <BottomTabBar aboveAd={showAdSlot} />}
        {/* 広告の下のセーフエリアに、本文が透けて見えないようにする。 */}
        {showAdSlot && (
          <div aria-hidden="true" className="fixed inset-x-0 bottom-0 z-30 h-[var(--app-ad-offset)] bg-[#3a312c]" />
        )}
        {showAdSlot && <AdBanner key={pathname} />}
      </div>
    </div>
  );
}
