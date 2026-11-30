# Deepa Studio enquiry form

The website sends enquiry JSON to the existing Google Apps Script web app URL. The POST uses `mode: "no-cors"`, so browser JavaScript cannot read its response body. To support duplicate warnings and show the generated Enquiry ID, the frontend sends a random 128-bit request token and polls the same web app's `doGet` JSONP status bridge. The backend caches only the response for that token for ten minutes; it does not store customer records outside the existing Google Sheet.

## Duplicate handling

- Google Sheets remains the source of truth. Under the existing Script Lock, `doPost` checks columns A-F before allocating an ID, uploading a photo, appending a row, or sending email.
- Matching normalized phone and occasion plus matching event date triggers a warning. For an empty submitted event date, the same phone and occasion within the previous 24 hours triggers a warning.
- `Continue Anyway` resubmits the same captured fields and photo with `allowDuplicate: true`. The backend performs the check again under the lock and proceeds intentionally.
- Accepted enquiries continue to use the existing `ENQ-000001` sequential ID scheme. Legacy IDs and rows are left untouched.
- The website shows the assigned ID only after the Apps Script status bridge reports success, then opens WhatsApp. Canceling the warning or pressing Escape keeps the form values and does not create a row.

The optional image remains JPG, PNG, or WEBP up to 5 MB. The frontend still validates the form and includes its hidden honeypot field. Apps Script repeats the existing validation and handles Drive upload, Sheets storage, and email notification.

## Local checks

Run:

```powershell
npm.cmd run build
node tests/duplicate-enquiry.test.cjs
```

The regression harness mocks Google Apps Script services. It covers first-time submission, normalized phone matching, occasion/date differences, the empty-date 24-hour rule, intentional override, sequential IDs, and a batch that verifies unique IDs while the mock lock is used. It does not contact the live web app or run true simultaneous Apps Script requests.

## Apps Script deployment

1. Open the existing Google Apps Script project and replace `Code.gs` with the updated workspace copy.
2. Save the project.
3. Select **Deploy → Manage deployments**.
4. Edit the existing Web App deployment, choose **New version**, and deploy it. Keep the existing deployment and Web App URL; do not create a separate deployment.
5. Confirm the Web App still executes as the studio account and is accessible to the intended website visitors. The new `doGet` status bridge and the updated `doPost` must both be in the deployed version.
6. Publish the frontend changes from this workspace to the website host.
7. Submit a new test enquiry and confirm it appears in the existing sheet. Submit the same phone, occasion, and event date again to confirm the warning appears; cancel and confirm there is no added row. Then try **Continue Anyway** and confirm one new row with the next ENQ ID appears.

The local mock tests passed, but the live Apps Script deployment and real Google Sheet have not been exercised from this workspace. Verify the live behavior after deploying both sides.
