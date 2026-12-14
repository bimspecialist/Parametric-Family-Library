# Commercial migration — draft, not deployed

Keep the free library. Revenue model: Google AdSense and individually quoted custom family services, no subscriptions. Preserve existing URLs, exports, branding, language settings and GitHub Pages until migration acceptance. Do not claim native RFA compatibility without evidence.

## Cloudflare
Existing .github/workflows/pages.yml builds and audits the complete _site directory with Node 22, Chromium, Pillow and bundled material assets. Use Cloudflare Pages Direct Upload from the approved existing CI build, not the raw repository. Before upload run node scripts/cloudflare-preflight.cjs _site. Pages free limits: 20,000 files, 25 MiB per asset. The offline ZIP and large material files may exceed the limit; move only confirmed oversized public/licensed files to R2, test checksums and downloads, and preserve the old URL using an explicit redirect or equivalent route. Never silently drop files. Keep R2 credentials in secret storage; establish budget/usage alerts. See https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/ and https://developers.cloudflare.com/pages/platform/limits/.

Create the Pages project in the owner's account. Deploy first to a preview URL, run existing geometry, material, offline and browser QA, validate all routes, downloads and language settings; then attach a domain owned by the owner. Do not alter DNS or disable GitHub Pages before acceptance. Keep a known working deployment for rollback.

## AdSense
Owner must create/verify an account, provide the actual publisher ID and approved site domain. Add owner-confirmed publisher code and ads.txt at the root; no invented ID. Draft and review About, Contact, Privacy and Terms with the actual operator details, data practices, licensing and privacy consent requirements. Review original content and distinguish actual geometry from concept images. Ads must not resemble download controls, overlay controls or encourage clicks. Configure required consent mechanisms, then request review. Do not display live ads until approved. See https://support.google.com/adsense/answer/7584263 and https://support.google.com/adsense/answer/12176698.

## Custom family service
custom-family.html creates a local text brief without collecting contact details or transmitting data. It is a preview, not a working request intake channel. Owner must choose the business email or authenticated form endpoint, agree to privacy/retention policy, implement server-side validation, anti-spam and safe handling of attachments, then test delivery and pricing workflow. Never publish confidential models or contact data without authorization.

## Acceptance
- Existing build/QA: rerun and record results.
- Preflight: run on actual staged site; fix oversized assets before deployment.
- Preview: smoke test all public sites and offline downloads.
- AdSense: verify domain and publisher settings, wait for Google Ready status.
- Custom requests: end-to-end delivery and acknowledgement test.
- Owner approval required for domain purchase, billing, live ads, and final DNS cutover.
