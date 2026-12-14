# AdSense readiness and policy copy — owner review required

Not yet a public legal policy. No ad network script should load until the owner confirms the published policies, site approval and applicable consent setup.

## About BIM Specialist
BIM Specialist provides browser-based parametric geometry generators, reference previews and downloadable model exports for engineering and design workflows. The catalog distinguishes conceptual geometry from native Revit families. Available formats, dimensional controls, hosting modes and verification evidence vary by design. Users should verify dimensions, host, materials, compatibility and engineering suitability before applying a model to a project.

## Draft Privacy Notice
The library uses browser-side preferences, including language, theme, units and saved favorites. The custom family brief currently downloads a text document locally; it does not transmit requests. Do not enter confidential or personal information in the preview.
Cloudflare provides website hosting and may process request information as necessary to deliver and protect the service. Review actual hosting logs, third-party dependencies, retention, international transfers and controller contact before publishing a complete privacy notice.
Advertising is not enabled in this preparation branch. If Google AdSense is activated, Google and advertising partners may use cookies or other identifiers for advertising, measurement and fraud prevention. Explain actual data processing, available choices and links to https://policies.google.com/technologies/partner-sites. Configure an appropriate Google-certified CMP where required before enabling advertising.
Owner review: confirm controller identity, a public privacy contact, lawful basis and applicable user rights, retention and complaint procedure. Do not publish home address, tax forms, account credentials or private contact details.

## Draft Terms of Use
The catalog is free to browse and use subject to the applicable license of each item and third-party asset. No blanket right to redistribute third-party models or textures is granted. Conceptual exports are not a guarantee of native RFA compatibility, fabrication suitability or regulatory compliance. Verify models in the intended workflow before use. Custom family design requires a separately agreed written scope, price, delivery format and acceptance criteria. Confirm licensing, intellectual property, liability and refund terms with the operator before publication.

## Contact
The operator must approve a public business email or a tested request form. Do not present the local-only brief as an active submission channel.

## Verification and deployment
Publisher ID verified from AdSense: pub-5386218928692257. The stage script adds the official metadata tag and ads.txt entry only to the Cloudflare stage. Select Meta tag or Ads.txt in AdSense after production URL is accessible; do not request review for an empty or preview site. See https://support.google.com/adsense/answer/12169212 and https://support.google.com/adsense/answer/12171612.

R2 is not enabled as of the last account check (HTTP 403, 10042). Activate R2 in dashboard after reviewing usage-based billing. Create private bucket bim-specialist-offline and configure OFFLINE_LIBRARY binding for preview and later production in Pages project. Use bucket-scoped R2 Object Read & Write credentials in GitHub secrets R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY. Existing Pages token stays separate. The CI uploads with multipart via AWS CLI, checks the full round-trip SHA-256, preserves the original ZIP outside the deployment tree, then streams the exact object via the original download route. No public R2 bucket or domain required. Verify preview GET/HEAD and full ZIP checksum before production. Keep old versioned objects until retention/rollback policy is approved; track storage growth. No billing activation or production cutover has been performed.
