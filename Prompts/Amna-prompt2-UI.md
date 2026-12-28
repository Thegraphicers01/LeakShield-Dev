Prompt 2 — Layout-Matching Skeletons & Privacy/Security Modal
*****Copy Prompt from here****
Continuing feat/ui-console. Code only, <=175 lines total:

1. ui/components/LayoutSkeleton.tsx — Accepts variant: "auth" | "console" and renders layout-matching skeleton screens (matching the centered login card geometry for auth, and the 3-line nav/user circle + center input bar + right visual cards for console). Subtle pulse only, no heavy animations.
2. ui/components/PrivacyConcernsModal.tsx — Structured modal opened by "View Privacy & Concerns" (and footer links). Must include clearly tabbed/sectioned blocks for:
     What We Take (invoice IDs, vendor, item, qty/unit, optional received_qty, GST/HSN, redacted issue notes)
     What We Cannot Take (bank passwords, CVVs, biometric/face data, clinical necessity verdicts)
     Security Path (HttpOnly/SameSite=Lax/Secure cookies, CSRF/rate-limit boundary, 5 MB file check, CSV formula neutralization, deterministic math lock)
     Data & Privacy, Terms, Contact Us, About Us, Help, Feedback (local session feedback queue).
