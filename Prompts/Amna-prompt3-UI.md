Prompt 3 — Shared Footer & Auth/User Screen
***Copy The prompt from here***
Continuing feat/ui-console. Code only, <=175 lines total:

1. ui/components/LeakShieldFooter.tsx — Compact footer on prism white + lavender hairline border with Data & Privacy, Terms, Contact Us, About Us, Help, Feedback, a "View Privacy & Concerns" button opening PrivacyConcernsModal, and an optional Agree to Terms checkbox (required before login submit).
2. ui/components/LoginCard.tsx — Centered bold lavender LEAKSHIELD header on prism white; square-rounded card (rounded-2xl, normal hover only) with user icon above Username, Password, Google, Email, and Passkey/Demo triggers, plus LeakShieldFooter. Uses LayoutSkeleton while auth state is pending.
