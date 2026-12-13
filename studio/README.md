# Isedwebi Studio — Sprint 04B.1 upgrade (private, not deployed)

## Before updating
Make an owner-only backup copy of the native register and retain a copy of the installed script. Use a separate private test spreadsheet and dedicated test evidence/export/draft/signed folders; do not use real artwork or personal data during positive-path tests. Check spreadsheet and script time zones (Africa/Johannesburg). The script checks existing header prefixes and appends columns; it does not overwrite data rows. An unexpected header stops migration; investigate rather than delete columns.

## Activate in the private TEST spreadsheet only

1. Confirm the spreadsheet title says TEST 04B. Open Extensions → Apps Script from that sheet. Save a copy of the old source. Replace the entire Code.gs with [Code.gs](./Code.gs) from develop/mvp-launch. Save. Check other script files for duplicate onOpen or setupStudio definitions.
2. Set Africa/Johannesburg in spreadsheet File → Settings and Apps Script Project Settings. Under Script properties add the four keys below. Use separate owner-only test folders. Copy only the ID after /folders/ and before any ? in each folder URL. Never use a real archive, spreadsheet ID or placeholder.

| Key | Test folder contents |
| --- | --- |
| EXPORT_FOLDER_ID | Catalogue exports |
| CERT_FOLDER_ID | Signed PDF samples |
| DRAFT_CERT_FOLDER_ID | Unsigned documents |
| EVIDENCE_FOLDER_ID | Individual synthetic evidence images |

3. In the editor select checkStudioSetup and click Run. Review the Google permissions. Return to the spreadsheet to read and dismiss the alert. Missing tabs and short headers are expected before setup. Stop for a header mismatch. Correct time zones and properties. Manually confirm each folder opens and has restricted owner-only access. Diagnostics check ID format and duplication only.
4. Run setupStudio once in the test project. Reload the spreadsheet in a desktop browser with edit access. Open Isedwebi Studio → 04B.1 — Check setup. Expect Basic checks passed, a Certificates tab and Publication review in Artworks column Z. Existing rows retain their values. Keep Review and Publication review at Draft for test records.
5. Choose Run self-tests. Expect 14 checks. If the version item is missing, reopen Extensions → Apps Script from the test sheet, confirm the saved source contains 04B.1, run onOpen manually and inspect Executions for errors. No deployment or installed trigger is needed. Leave the master untouched pending separate approval.

## Provenance
Archive unmodified individual images in the configured evidence folder; enter Drive file ID, SHA256 from a trusted original, and Role (Front, Back, Signature, Progress, Other) for each Evidence row. A ZIP URL or ZIP checksum is not an individual image checksum. Verify selected artwork reports matches, not authorship. Approval checks recompute each linked file's hash and check its folder and image MIME type. A mismatch blocks export and certificate creation even if an earlier check passed.
Artist enters Rights = Cleared only after rights review, Declaration = Confirmed only after artist declaration, Reviewer and Reviewed date, Review = Approved only after review. Standard requires front/back/signature and dimensions. Historical exception requires verified front and documented reason for missing evidence; never waive rights, declaration or review. Check actual photographs manually (a hash does not identify subject or authenticate signatures). Publication review is separate; public image and alt text required for catalogue export. Explicit TEST series or TEST-prefixed titles are blocked. For positive tests use a disposable register and synthetic image labelled as such in dedicated test folders; never merge its export into the site. Use a non-TEST title only in that isolated copy to exercise the positive branch, and destroy or retain clearly segregated artifacts.

## Certificate lifecycle
Draft certificate reserves a unique ID and ledger row before creating an unsigned document. Creating status indicates interrupted operation; reconcile the reserved ID and file manually, do not clear references to retry blindly. Manually check and sign PDF outside the script, save in restricted signed folder. Record signed certificate accepts an existing PDF file ID and records operator attestation and hash; it does not inspect or cryptographically validate signatures. Revocation requires a reason; does not remove a file or notify recipients. No public QR lookup or automatic issuance. Reissue requires a controlled manual workflow (not implemented). Do not sign or issue synthetic documents as genuine.

## Nana
Create Nana intake form (closed) only in a private test copy first. Find NANA_FORM_ID in script properties, open that form in Drive. Review owner access, responder settings, privacy notice, retention and contact details before opening. No children’s details, no marketing opt-in inferred. For test only, temporarily enable responses for a restricted adult tester using synthetic data, submit, close, run Reconcile Nana responses twice; first adds one request, second adds zero. Form responses stay in Forms; new form does not create a response sheet. Older linked forms are not silently changed; old responses without adult confirmation require manual review. Manual reconciliation only, no automatic triggers or mail. Invalid responses stay in Forms for restricted review and deletion according to policy.

## Metrics
Enter actual minutes, labour rate, AI/hosting/other costs in ZAR (explicit 0 if none), outcome status. Recalculate selected metrics row computes labour and direct cost; blanks or negative amounts rejected. Use one row per task and sum completed outcomes separately; no assumed margin, revenue or throughput. Record elapsed time manually. Use aggregate metrics only outside the private workspace.

## Regression and release
Run selfTests; then verify Draft certificate rejection, no approved export, wrong hash rejection, historical exception reason required, isolated positive draft certificate, duplicate rejection, signed PDF recording and revocation (test-only), Nana twice, metrics 30 minutes at 500 ZAR/h plus 20/10/5 = 285 ZAR. Review generated artifacts and permissions. No production deployment, no Betterloop installation.
Catalogue delta is allowlisted and must be manually merged by artwork ID with existing catalogue after review; do not replace the full catalogue with a delta. No automatic deletion or publishing. AI drafting: use only approved public title, medium, story and series; human review, no invented rights or history. No AI API calls.
