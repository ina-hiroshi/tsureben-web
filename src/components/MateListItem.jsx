import { isDemoMateEmail } from '../dev/demoMate';
import { formatMateAffiliation } from '../utils/formatMateAffiliation';

/** 連れ勉リスト共通の1件表示 */
export default function MateListItem({ user, actions }) {
  const affiliation = formatMateAffiliation(user);

  return (
    <li className="flex min-h-[56px] min-w-0 items-center justify-between border-b border-tsure-border/50 py-2">
      <div className="min-w-0 flex-1">
        <p className="break-words font-semibold text-tsure-on-primary leading-snug">
          {user.name || user.email}
          {isDemoMateEmail(user.email) && (
            <span className="text-xs font-normal text-tsure-border ml-1">（デモ）</span>
          )}
        </p>
        {affiliation && (
          <p className="break-words text-xs text-tsure-border mt-0.5 leading-snug line-clamp-2">{affiliation}</p>
        )}
      </div>
      {actions ? (
        <div className="ml-2 flex shrink-0 flex-nowrap items-center space-x-2 whitespace-nowrap">{actions}</div>
      ) : null}
    </li>
  );
}
