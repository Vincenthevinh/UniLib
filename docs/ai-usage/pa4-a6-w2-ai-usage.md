# AI Usage Log — PA4 A6-W2 Local Handoff

- **Work package:** A6-W2 — local screenshots, demo script, and handoff report
- **Repository baseline reviewed:** `main@8817bcf2d3b0ed0a20cfc28cd84c829c1fa9add5`
- **AI tool:** Copilot SDK in VS Code
- **Human owner in A6 record:** Vũ Thị Ánh; this entry does not imply owner or peer sign-off.

| Area | AI-assisted work | Verification, changes, and remaining review |
|---|---|---|
| Screenshot coverage and source match | Inspected the local screenshot inventory for SCR-01–SCR-12, visually reviewed the 12 PNGs, computed their SHA-256 hashes, and compared the login composition against the checked-out `AuthLayout.jsx` and `Login.jsx`. Updated the evidence summary. | Confirmed all 12 screen IDs are present and visually match the current local checkout. SCR-01's preview URL/build ID was not recorded, so its capture origin is not independently verified. Noted a potentially misleading “Inactive” badge on SCR-05 for human review. This does not establish that the checkout is the latest remote `main` or that the images are from a production deployment. Owner/peer should review the final diff before handoff. |
| Demo script and A6 handoff | Reworked the script into a 6:30 local visual walkthrough and amended A6 to distinguish screenshot coverage from functional or deployment acceptance. Corrected the SCR-07 description to reflect that the screenshot has no API-loaded reader data or checkout receipt. | Claims are limited to what is visible in the images and previously recorded provenance. Expected backend behavior is labelled unverified where an image cannot prove it. No frontend/backend code or database was changed. |

No Vercel login, project creation, deployment, public flow, screenshot recapture, deletion/replacement of team images, or A1–A5 rerun was performed for this update. No build or test suite was run because the changes are documentation-only. Human review and sign-off remain outstanding.
