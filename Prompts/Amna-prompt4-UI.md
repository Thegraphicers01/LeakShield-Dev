Prompt 4 — Main 3-Zone Audit Console (LeakShieldConsole.tsx)
****Copy Prompt from here*********
Continuing feat/ui-console. Code only, <=195 lines total:

1. Top-left nav: 3-line split drawer (Records, Files Uploaded, Summary, Analysis, About Us, Help, bottom Logout) immediately before the User Circle (clicking user circle toggles the layout-matching session/loading view without leaking prior rows).
2. Center canvas: square-rounded input bar with + upload trigger (validated via security.ts) + issue-elaboration typer + Re-run button calling POST /audit with automatic initialData fallback.
3. Far-right panel: square-rounded visual cards (leak total, status breakdown, short-delivery count) + Summary & Analysis text directly underneath.
4. Row click opens slide-over evidence drawer showing flags and citations. Normal hover only (transition-colors duration-150), uses LayoutSkeleton during fetches.
5. Wire exports to app/page.tsx and app/login/page.tsx using App Router.
