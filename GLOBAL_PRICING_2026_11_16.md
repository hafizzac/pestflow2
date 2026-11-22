# Global website pricing and preferences — 16 November 2026

Published at https://pestflow.my/pricing/ with matching app registration/checkout handoff.

Behavior:
- New visitors now receive currency automatically from their IP country: Malaysia MYR, Singapore SGD, other/unknown USD. English remains the initial language unless a language preference is saved. See AUTO_CURRENCY_2026_11_16.md.
- Market suggestions: International -> USD, Malaysia -> MYR, Singapore -> SGD. Language does not change with country/currency.
- Currency can be overridden independently of market. Only supported USD/MYR/SGD are offered.
- English/Bahasa Melayu website preference and market/currency persist in browser storage across marketing pages. Editorial pages retain their native content language; selecting a website language does not claim every article is translated.
- Prices come from the same Super Admin-backed live catalog as checkout, with monthly/yearly totals and current promotions. No exchange-rate conversion and no plan-price settings were changed.
- Unavailable prices fail closed: no stale currency amounts are shown and buy links remain disabled. Late responses cannot overwrite the selected currency.
- Validated currency and locale travel with buy links through registration/login to subscription review. Missing legacy currency remains MYR for backward compatibility.
- The signup path now retains explicit website plan selection for a primary tenant admin. Payment still requires review, terms and a deliberate continue action.
- Website language does not translate the full app, transactional email or legal/editorial content automatically. Tenant invoice currency is independent of SaaS subscription billing currency.
- Published shared CSS on every marketing page; mobile pricing layout and independent preference controls verified.

Validation:
- 26 existing/new website tests passed.
- 25 app unit/component tests passed, including actual USD payload to checkout and existing MYR behavior.
- Browser tests: three currencies, independent language, persistence, yearly link parameters, out-of-order requests, failure blocking and no mobile overflow.
- Live browser: HTTP 200, API-backed USD/MYR/SGD pricing, BM dynamic labels, SGD + ms retained at app registration, no page errors. No live signup/payment/test message was submitted.
- All 24 public routes, 24 social preview images and sitemap verified after deployment.
- App service-worker bytes match the published build.

Rollback:
Website: /var/www/pestflow2-releases/global-pricing-before-20261116
App: /var/www/pestcontrol/frontend/releases/before-global-pricing-20261116
