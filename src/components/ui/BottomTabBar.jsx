import { Link, useLocation } from 'react-router-dom';
import { BOTTOM_TAB_ITEMS } from '../../utils/navConfig';
import AppIcon from './AppIcon';

export default function BottomTabBar({ aboveAd }) {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="メインナビゲーション"
      className={`app-chrome-layer fixed inset-x-0 z-40 grid grid-cols-5 bg-tsure-bg/70 pl-[var(--safe-left)] pr-[var(--safe-right)] backdrop-blur-[20px] backdrop-brightness-[.32] md:hidden ${
        aboveAd ? 'bottom-[var(--app-ad-offset)]' : 'bottom-0 pb-[var(--safe-bottom)]'
      }`}
    >
      {BOTTOM_TAB_ITEMS.map(({ to, label, icon }) => {
        const active = pathname === to;
        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? 'page' : undefined}
            className={`flex h-14 touch-manipulation flex-col items-center justify-center gap-1 text-xs no-underline focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 ${
              active ? 'font-bold text-tsure-accent' : 'text-tsure-on-primary'
            }`}
          >
            <AppIcon icon={icon} strokeWidth={active ? 3.25 : 2} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
