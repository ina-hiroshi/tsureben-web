# Navigation

## Mobile (&lt; md / 768px)

- `AppHeader`: safe-area-top, hamburger → dropdown nav. Translucent `tsure-bg`, 20px backdrop blur.
- `sm` (640px+): header right shows settings / admin / logout.
- `BottomTabBar`: ホーム、タイマー、計画、記録、連れ勉。Icons and 12px labels, with `tsure-accent`, bold text and `aria-current="page"` for the selected tab.
- Tabs are 56px tall plus the bottom safe area. On iOS, the native banner sits inside the safe area and the tabs sit directly above it. `--bottom-chrome` reserves the tabs, ad and safe-area height for page content and overlays.
- Tabs are hidden in teacher mode, on admin routes, and when `showNav={false}`.
- Use opaque layers for `prefers-reduced-transparency: reduce` or `prefers-contrast: more`.
- Touch targets 44px minimum. `Button` scales to .97 on press (.99 for `lg`) in 100ms, except with reduced motion.

## Tablet & desktop (≥ md)

- `AppSidebar`: left, logo + icon nav + user actions at bottom. Selected item uses white at 16% opacity and bold text.
- The mobile header and tab bar are hidden. `--bottom-chrome` is 0px.
