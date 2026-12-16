# AdSense release gates

Status: ads disabled. This is an internal release checklist, not an attestation of ownership or Google approval.

## Before requesting review

- Preserve the verified Search Console and AdSense meta tags, robots.txt and ads.txt.
- Check the actual published release and record the commit. Check all sitemap routes and representative browser workflows.
- The operator must confirm commercial publication rights for the specific release's source geometry, illustrations, brand, and third-party assets. Record evidence and exceptions privately. Do not change REVIEW to PASS merely because an asset was generated, downloaded or given a hash. Do not publish confidential project materials.
- Record visual/reference mismatches, unsupported mounting modes, and actual Revit import status as separate engineering findings; do not describe mesh formats as certified RFA.
- Do not request review until the owner confirms content rights and any known infringing content is resolved.

## Before enabling ads

1. Confirm Google has approved the site. Keep Auto ads off initially. No ad units on generators, download/preview controls, Material Studio, Space Studio, contact, custom inquiry, privacy, terms, error pages, or other utility-only pages.
2. For the first limited rollout, consider only the substantive Knowledge Center article, with an explicitly separated and labeled manual unit, subject to Google's placement policies. Do not use ad-looking navigation, overlays, interstitials or click inducements.
3. Install Google's current official code only after confirming configuration. Test published European and US messages using documented preview parameters; verify reject, accept, preferences, applicable opt-out and revocation. Test mobile and desktop; do not submit or click actual ads during QA.
4. Review privacy text against actual behavior. Validate CSP against Google's required origins and the actual scripts, initially in Report-Only; do not enforce a blanket policy that blocks the CMP. Remove unsafe-inline only after migrating inline event handlers and validating every generator type.
5. Confirm actual free hosting usage and spending controls. No paid plan, additional domain or service without owner authorization.
6. Use a rollback switch and verify no ads render on excluded pages. Do not launch on an unverified or rejected site.

## Evidence

- Google AdSense help: https://support.google.com/adsense/answer/1346295 (ad placement)
- https://support.google.com/adsense/answer/9262311 (Auto ads page exclusions)
- https://support.google.com/adsense/answer/10924669 (Privacy & messaging tests)
- https://support.google.com/adsense/answer/10959060 (consent revocation)

## Operator confirmation template (not yet signed)

Release commit:
Rights evidence references (private):
Exceptions requiring removal or permission:
Authorized by:
Date:
Commercial publication authorized: YES / NO / PARTIAL

## Engineering and abuse limits

- Test evidence for structure, dimensions, or export syntax is not independent visual inspection or native Revit verification.
- Contact proxy throttles are process-local and reset on restart; direct access to Apps Script remains possible until a private shared-secret check is added to the Apps Script deployment. Arithmetic verification is not a strong CAPTCHA. Do not claim complete protection against abuse.
