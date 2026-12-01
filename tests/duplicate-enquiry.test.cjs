const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const legacyRow = ["DS-AEC38C86", new Date(Date.now() - 10 * 86400000), "Legacy customer", "9000000000", "other", "", "legacy", "", "New"];
const rows = [legacyRow.slice()];
const properties = new Map();
const cache = new Map();
const emails = [];
const files = [];
let lockHeld = false;
let driveUploadFails = false;

const sheet = {
  getLastRow: () => rows.length,
  getRange(startRow, startColumn, rowCount, columnCount) {
    const selected = rows.slice(startRow - 1, startRow - 1 + rowCount).map((row) => row.slice(startColumn - 1, startColumn - 1 + columnCount));
    return {
      getValues: () => selected,
      getDisplayValues: () => selected.map((row) => row.map(String)),
      getValue: () => rows[startRow - 1]?.[startColumn - 1],
      setValue(value) { rows[startRow - 1][startColumn - 1] = value; },
      setValues(values) { values.forEach((row, index) => row.forEach((value, column) => { rows[startRow - 1 + index][startColumn - 1 + column] = value; })); },
    };
  },
  appendRow(row) { rows.push(row.slice()); },
  deleteRow(rowNumber) { rows.splice(rowNumber - 1, 1); },
};
const folder = { createFile(blob) { if (driveUploadFails) throw new Error("Drive unavailable"); const file = { name: blob.name, getUrl: () => `https://drive.example/${blob.name}` }; files.push(file); return file; } };

const context = {
  console,
  Date,
  JSON,
  String,
  Number,
  Math,
  isNaN,
  LockService: { getScriptLock: () => ({ waitLock() { assert.equal(lockHeld, false, "script lock must not be re-entered"); lockHeld = true; }, hasLock: () => lockHeld, releaseLock() { lockHeld = false; } }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (key) => properties.get(key) || null, setProperty: (key, value) => properties.set(key, value), setProperties: (values) => Object.entries(values).forEach(([key, value]) => properties.set(key, value)), deleteProperty: (key) => properties.delete(key) }) },
  CacheService: { getScriptCache: () => ({ put: (key, value) => cache.set(key, value), get: (key) => cache.get(key) || null }) },
  SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }) },
  Session: { getScriptTimeZone: () => "Asia/Kolkata" },
  Browser: { inputBox: () => "cancel", Buttons: { OK_CANCEL: "OK_CANCEL" } },
  Utilities: {
    DigestAlgorithm: { SHA_256: "sha256" },
    computeDigest(_algorithm, value) { return require("node:crypto").createHash("sha256").update(String(value)).digest(); },
    base64Encode: (value) => Buffer.from(value).toString("base64"),
    base64EncodeWebSafe: (value) => Buffer.from(value).toString("base64url"),
    getUuid: (() => { let n = 1; return () => `00000000-0000-4000-8000-${String(n++).padStart(12, "0")}`; })(),
    formatDate(date, _zone, format) {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");
      if (format === "yyyy-MM-dd") return `${yyyy}-${mm}-${dd}`;
      return `${yyyy}-${mm}-${dd} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;
    },
    base64Decode: (value) => Buffer.from(value, "base64"),
    newBlob: (bytes, type, name) => ({ bytes, type, name }),
  },
  DriveApp: { getFoldersByName: () => ({ hasNext: () => true, next: () => folder }), createFolder: () => folder },
  MailApp: { sendEmail: (message) => emails.push(message) },
  ContentService: { MimeType: { JSON: "application/json", JAVASCRIPT: "application/javascript" }, createTextOutput(text) { return { text, setMimeType(type) { this.mimeType = type; return this; } }; } },
};
vm.createContext(context);
vm.runInContext(fs.readFileSync("Code.gs", "utf8"), context, { filename: "Code.gs" });

// Drive image links are normalized to an embeddable thumbnail endpoint used by <img>.
assert.equal(context.productImageUrl("https://drive.google.com/file/d/FILE_ID_123/view?usp=sharing"), "https://drive.google.com/thumbnail?id=FILE_ID_123&sz=w1200");
assert.equal(context.productImageUrl("https://drive.google.com/uc?export=view&id=FILE_ID_456"), "https://drive.google.com/thumbnail?id=FILE_ID_456&sz=w1200");
assert.equal(context.productImageUrl("https://lh3.googleusercontent.com/d/FILE_ID_789=w1200"), "https://drive.google.com/thumbnail?id=FILE_ID_789&sz=w1200");
assert.equal(context.productImageUrl("https://example.com/blouse.webp"), "https://example.com/blouse.webp", "non-Drive HTTPS image URLs remain unchanged");

let tokenIndex = 1;
function requestToken() { return String(tokenIndex++).padStart(32, "0"); }
function submit(values) {
  const result = context.doPost({ postData: { contents: JSON.stringify({ requestToken: requestToken(), ...values }) } });
  return JSON.parse(result.text);
}
function enquiry(values = {}) {
  return { name: "Customer", phone: "9876543210", occasion: "wedding", eventDate: "2026-12-20", details: "", photoBase64: "", photoType: "", ...values };
}
function imageBytes(type, tail = [1, 2, 3, 4]) {
  const signatures = { "image/jpeg": [0xff, 0xd8, 0xff], "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "image/webp": [0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50] };
  return Buffer.from([...signatures[type], ...tail]);
}

// First-time customer gets the first sequential ID; legacy DS data remains intact.
const first = submit(enquiry({ name: "Asha" }));
assert.equal(first.success, true);
assert.equal(first.enquiryId, "ENQ-000001");
assert.equal(rows.length, 2);
assert.equal(rows[0][0], "DS-AEC38C86");
assert.equal(properties.get("DEEPA_STUDIO_ENQUIRY_SEQUENCE"), "1");
assert.equal(emails.length, 1);

// Equivalent +91 and leading-zero numbers match, with no side effects or ID use.
const duplicateToken = requestToken();
const duplicateResult = JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ requestToken: duplicateToken, ...enquiry({ name: "Asha duplicate", phone: "+91 (98765) 43210", photoBase64: imageBytes("image/png").toString("base64"), photoType: "image/png" }) }) } }).text);
assert.equal(duplicateResult.duplicate, true);
assert.equal(duplicateResult.existingEnquiryId, "ENQ-000001");
assert.equal(duplicateResult.existingCustomerName, "Asha");
assert.equal(rows.length, 3);
assert.equal(rows[1][0], "ENQ-000001", "original enquiry row remains unchanged");
assert.equal(rows[2][0], "DUPLICATE OF ENQ-000001");
assert.equal(rows[2][8], "Duplicate");
assert.match(rows[2][7], /^https:\/\/drive\.example\/DUPLICATE-\d+-[a-f0-9]+\.png$/);
assert.equal(properties.get("DEEPA_STUDIO_ENQUIRY_SEQUENCE"), "1");
assert.equal(emails.length, 1);
assert.equal(files.length, 1, "a duplicate reference photo is saved to Drive");
const callback = `DeepaStudioEnquiryCallbacks.cb_${duplicateToken}`;
const statusJsonp = context.doGet({ parameter: { requestToken: duplicateToken, callback } }).text;
assert.match(statusJsonp, /duplicate/);

// A later matching request still points to the accepted enquiry, not its log row.
const secondDuplicate = submit(enquiry({ name: "Another attempt", phone: "9876543210" }));
assert.equal(secondDuplicate.existingEnquiryId, "ENQ-000001");
assert.equal(rows[3][0], "DUPLICATE OF ENQ-000001");
assert.equal(rows[3][7], "", "duplicate without a photo retains an empty photo URL");
const duplicateFileNames = files.map((file) => file.name);
const repeatedWithImage = submit(enquiry({ name: "Repeated image duplicate", phone: "9876543210", photoBase64: imageBytes("image/jpeg").toString("base64"), photoType: "image/jpeg" }));
assert.equal(repeatedWithImage.duplicate, true);
assert.notEqual(files[1].name, duplicateFileNames[0], "every duplicate upload gets a unique filename");
assert.equal(rows[4][7], `https://drive.example/${files[1].name}`);
const counterBeforeUploadFailure = properties.get("DEEPA_STUDIO_ENQUIRY_SEQUENCE");
const emailCountBeforeUploadFailure = emails.length;
driveUploadFails = true;
const failedPhotoDuplicate = submit(enquiry({ name: "Duplicate when Drive fails", phone: "9876543210", photoBase64: imageBytes("image/webp").toString("base64"), photoType: "image/webp" }));
driveUploadFails = false;
assert.equal(failedPhotoDuplicate.duplicate, true);
assert.match(failedPhotoDuplicate.message, /duplicate enquiry recorded.*photo could not be saved/i);
assert.equal(rows[5][7], "", "Drive failure does not block duplicate logging");
assert.equal(rows[5][8], "Duplicate");
assert.equal(properties.get("DEEPA_STUDIO_ENQUIRY_SEQUENCE"), counterBeforeUploadFailure, "duplicate photos do not consume ENQ IDs");
assert.equal(emails.length, emailCountBeforeUploadFailure, "duplicate submissions do not send normal notification email");
const invalidPhotoDuplicate = submit(enquiry({ name: "Invalid MIME duplicate", phone: "9876543210", photoBase64: Buffer.from("bad").toString("base64"), photoType: "image/gif" }));
assert.equal(invalidPhotoDuplicate.duplicate, true);
assert.match(invalidPhotoDuplicate.message, /photo could not be saved/i);
assert.equal(rows[6][7], "", "invalid image payload does not prevent duplicate logging");
const oversizedDuplicate = submit(enquiry({ name: "Oversized duplicate", phone: "9876543210", photoBase64: Buffer.alloc(5 * 1024 * 1024 + 1).toString("base64"), photoType: "image/png" }));
assert.equal(oversizedDuplicate.duplicate, true);
assert.match(oversizedDuplicate.message, /photo could not be saved/i);
assert.equal(rows[7][7], "", "oversized image does not prevent duplicate logging");

// A different occasion and a different event date are accepted.
assert.equal(submit(enquiry({ name: "Different occasion", occasion: "festive" })).enquiryId, "ENQ-000002");
assert.equal(submit(enquiry({ name: "Different date", eventDate: "2026-12-21" })).enquiryId, "ENQ-000003");

// Empty incoming event date falls back to phone + occasion within the prior 24 hours.
const noDateDuplicate = submit(enquiry({ name: "No date duplicate", phone: "0091 98765 43210", eventDate: "" }));
assert.equal(noDateDuplicate.duplicate, true);
assert.equal(noDateDuplicate.existingEnquiryId, "ENQ-000003");
assert.equal(rows.length, 11);

// The legacy allowDuplicate flag is ignored and cannot bypass strict matching.
const intentional = submit(enquiry({ name: "Intentional duplicate", phone: "09876543210", allowDuplicate: true }));
assert.equal(intentional.duplicate, true);
assert.equal(intentional.existingEnquiryId, "ENQ-000001");
assert.equal(rows[11][0], "DUPLICATE OF ENQ-000001");
assert.equal(rows[11][8], "Duplicate");
assert.equal(rows.length, 12);

// Concurrent-style batch: all accepted rows receive distinct sequential IDs under the lock.
const simultaneous = ["1111111111", "2222222222", "3333333333"].map((phone) => enquiry({ phone, occasion: "other", eventDate: "2027-01-01" }));
const simultaneousResults = simultaneous.map((value) => submit(value));
assert.deepEqual(simultaneousResults.map((result) => result.enquiryId), ["ENQ-000004", "ENQ-000005", "ENQ-000006"]);
assert.equal(new Set(simultaneousResults.map((result) => result.enquiryId)).size, simultaneousResults.length);
assert.equal(lockHeld, false);

// Admin authentication, listing, status validation, and duplicate protection.
const adminSalt = "test-salt";
properties.set("DEEPA_ADMIN_PASSWORD_SALT", adminSalt);
properties.set("DEEPA_ADMIN_PASSWORD_HASH", context.hashAdminPassword("correct horse battery", adminSalt));
assert.throws(() => context.adminLogin({ password: "wrong password" }), /Invalid admin password/);
const login = context.adminLogin({ password: "correct horse battery" });
assert.equal(login.success, true);
assert.equal(login.sessionToken.length, 64);
const header = ["Enquiry ID", "Date & Time", "Customer Name", "Phone Number", "Occasion", "Event Date", "Design Details", "Photo URL", "Status"];
rows.unshift(header.slice());
const listed = context.adminList({ adminToken: login.sessionToken });
assert.equal(listed.success, true);
assert.equal(listed.enquiries.some((item) => item.enquiryId === "Enquiry ID"), false, "header row must not be returned");
assert.equal(listed.enquiries.some((item) => item.status === "Duplicate"), true, "admin list must include duplicate rows");
const listedDuplicate = listed.enquiries.find((item) => item.status === "Duplicate");
assert.equal(listedDuplicate.enquiryId, "DUPLICATE OF ENQ-000001", "duplicate rows must be returned regardless of ID format");
assert.equal(listedDuplicate.name, "Asha duplicate");
assert.equal(listedDuplicate.phone, "+91 (98765) 43210");
assert.equal(listedDuplicate.occasion, "wedding");
assert.equal(listedDuplicate.eventDate, "2026-12-20");
assert.equal(listedDuplicate.details, "");
assert.match(listedDuplicate.photoUrl, /^https:\/\/drive\.example\/DUPLICATE-/);
assert.throws(() => context.adminList({ adminToken: "invalid" }), /session expired/i);
assert.throws(() => context.adminUpdateStatus({ adminToken: login.sessionToken, enquiryId: "ENQ-000001", status: "Duplicate" }), /Invalid status/);
assert.throws(() => context.adminUpdateStatus({ adminToken: login.sessionToken, enquiryId: "DUPLICATE OF ENQ-000001", status: "Confirmed" }), /Invalid Enquiry ID/);
assert.equal(context.adminUpdateStatus({ adminToken: login.sessionToken, enquiryId: "ENQ-000001", status: "Confirmed" }).success, true);
assert.equal(rows[2][8], "Confirmed");
assert.deepEqual(rows[0], header, "status updates must preserve row 1 headers");

// One-time Script Property setup rejects missing/short values and stores a compatible salted hash.
const savedSaltBeforeSetup = properties.get("DEEPA_ADMIN_PASSWORD_SALT");
const savedHashBeforeSetup = properties.get("DEEPA_ADMIN_PASSWORD_HASH");
properties.delete("DEEPA_ADMIN_SETUP_PASSWORD");
assert.throws(() => context.configureDeepaStudioAdminPassword(), /at least 12 characters/);
assert.equal(properties.get("DEEPA_ADMIN_PASSWORD_SALT"), savedSaltBeforeSetup);
assert.equal(properties.get("DEEPA_ADMIN_PASSWORD_HASH"), savedHashBeforeSetup);
properties.set("DEEPA_ADMIN_SETUP_PASSWORD", "short");
assert.throws(() => context.configureDeepaStudioAdminPassword(), /at least 12 characters/);
assert.equal(properties.get("DEEPA_ADMIN_PASSWORD_SALT"), savedSaltBeforeSetup);
assert.equal(properties.get("DEEPA_ADMIN_PASSWORD_HASH"), savedHashBeforeSetup);
const newPassword = "new-secure-password";
properties.set("DEEPA_ADMIN_SETUP_PASSWORD", newPassword);
context.configureDeepaStudioAdminPassword();
assert.equal(properties.has("DEEPA_ADMIN_SETUP_PASSWORD"), false, "temporary setup password must be deleted");
assert.notEqual(properties.get("DEEPA_ADMIN_PASSWORD_HASH"), newPassword);
assert.equal(context.hashAdminPassword(newPassword, properties.get("DEEPA_ADMIN_PASSWORD_SALT")), properties.get("DEEPA_ADMIN_PASSWORD_HASH"));
assert.notEqual(properties.get("DEEPA_ADMIN_PASSWORD_SALT"), savedSaltBeforeSetup);
const setupLogin = context.adminLogin({ password: newPassword });
assert.equal(setupLogin.success, true, "configured password must verify through existing adminLogin");

// Header-only sheet returns no enquiries.
const savedRowsForEmpty = rows.splice(1);
assert.equal(context.adminList({ adminToken: setupLogin.sessionToken }).enquiries.length, 0);
rows.push(...savedRowsForEmpty);

// CRM CRUD validates sessions/fields, uses server IDs, and protects duplicate rows.
const crmCreate = context.adminCreate({ adminToken: setupLogin.sessionToken, name: "CRM Client", phone: "9812345678", occasion: "Wedding", eventDate: "2027-03-14", details: "Blue silk", photoUrl: "", status: "New" });
assert.equal(crmCreate.success, true);
assert.equal(crmCreate.enquiryId, "ENQ-000007");
assert.deepEqual(rows[0], header, "create must preserve row 1 headers");
const driveFileCountBeforeAdminUploads = files.length;
const urlOnlyCreate = context.adminCreate({ adminToken: setupLogin.sessionToken, name: "URL Photo Client", phone: "9812345679", occasion: "Reception", eventDate: "2027-03-15", details: "Reference by URL", photoUrl: "https://example.test/reference.jpg", status: "New" });
assert.equal(urlOnlyCreate.enquiryId, "ENQ-000008");
assert.equal(rows.find((row) => row[0] === urlOnlyCreate.enquiryId)[7], "https://example.test/reference.jpg", "create without a file should preserve the provided HTTPS photo URL");
assert.equal(files.length, driveFileCountBeforeAdminUploads, "URL-only create must not upload to Drive");
const smallPng = imageBytes("image/png").toString("base64");
const imageCreate = context.adminCreate({ adminToken: setupLogin.sessionToken, name: "Uploaded Image Client", phone: "9812345680", occasion: "Engagement", eventDate: "2027-03-16", details: "Uploaded image", photoUrl: "", photoBase64: smallPng, photoType: "image/png", status: "New" });
assert.equal(imageCreate.enquiryId, "ENQ-000009");
const imageCreateRow = rows.find((row) => row[0] === imageCreate.enquiryId);
assert.match(imageCreateRow[7], /^https:\/\/drive\.example\/ADMIN-/);
assert.equal(files.length, driveFileCountBeforeAdminUploads + 1, "admin create should upload one image to Drive");
const originalPhotoUrl = imageCreateRow[7];
const replacementImage = imageBytes("image/webp").toString("base64");
assert.equal(context.adminEdit({ adminToken: setupLogin.sessionToken, enquiryId: imageCreate.enquiryId, name: "Uploaded Image Client", phone: "9812345680", occasion: "Engagement", eventDate: "2027-03-16", details: "Replaced image", photoUrl: "not-an-https-url", photoBase64: replacementImage, photoType: "image/webp", status: "Confirmed" }).success, true);
const replacementPhotoUrl = imageCreateRow[7];
assert.notEqual(replacementPhotoUrl, originalPhotoUrl, "replacement upload updates column H to a new Drive URL");
assert.equal(files.length, driveFileCountBeforeAdminUploads + 2, "replacement uploads a new Drive image without deleting prior files");
assert.equal(context.adminEdit({ adminToken: setupLogin.sessionToken, enquiryId: imageCreate.enquiryId, name: "Uploaded Image Client", phone: "9812345680", occasion: "Engagement", eventDate: "2027-03-16", details: "Preserve image", photoUrl: "", status: "Confirmed" }).success, true);
assert.equal(imageCreateRow[7], replacementPhotoUrl, "editing without a replacement or clear action preserves the existing image URL");
assert.equal(context.adminEdit({ adminToken: setupLogin.sessionToken, enquiryId: imageCreate.enquiryId, name: "Uploaded Image Client", phone: "9812345680", occasion: "Engagement", eventDate: "2027-03-16", details: "Image cleared", photoUrl: replacementPhotoUrl, clearPhoto: true, status: "Confirmed" }).success, true);
assert.equal(imageCreateRow[7], "", "explicit Clear Image removes the URL from column H");
assert.equal(files.length, driveFileCountBeforeAdminUploads + 2, "clearing an image does not delete old Drive files");
for (const [photoType, photoBytes] of [["image/jpeg", "jpeg"], ["image/png", "png"], ["image/webp", "webp"]]) {
  const encoded = imageBytes(photoType).toString("base64");
  const uploaded = context.adminCreate({ adminToken: setupLogin.sessionToken, name: `MIME ${photoType}`, phone: `98123456${String(90 + files.length).slice(-2)}`, occasion: "Photo test", eventDate: `2027-04-${String(10 + files.length).padStart(2, "0")}`, photoBase64: `data:${photoType};base64,${encoded}`, photoType, status: "New" });
  assert.equal(uploaded.success, true, `${photoType} data URI uploads should be accepted`);
}
const rowsBeforeInvalidUploads = rows.length;
const filesBeforeInvalidUploads = files.length;
assert.throws(() => context.adminCreate({ adminToken: setupLogin.sessionToken, name: "Invalid MIME Client", phone: "9812345681", occasion: "Party", photoBase64: smallPng, photoType: "image/gif", status: "New" }), /Unsupported photo format/);
assert.throws(() => context.adminCreate({ adminToken: setupLogin.sessionToken, name: "Spoofed MIME Client", phone: "9812345688", occasion: "Party", photoBase64: smallPng, photoType: "image/jpeg", status: "New" }), /signature does not match/);
assert.throws(() => context.adminCreate({ adminToken: setupLogin.sessionToken, name: "MIME Mismatch Client", phone: "9812345684", occasion: "Party", photoBase64: `data:image/jpeg;base64,${smallPng}`, photoType: "image/png", status: "New" }), /does not match/);
assert.throws(() => context.adminCreate({ adminToken: setupLogin.sessionToken, name: "Malformed Base64 Client", phone: "9812345685", occasion: "Party", photoBase64: "%%%not-base64%%%", photoType: "image/png", status: "New" }), /Malformed base64/);
assert.throws(() => context.adminCreate({ adminToken: setupLogin.sessionToken, name: "Malformed URI Client", phone: "9812345686", occasion: "Party", photoBase64: "data:image/png;base64,@@@", photoType: "image/png", status: "New" }), /Malformed image data URI/);
assert.throws(() => context.adminCreate({ adminToken: setupLogin.sessionToken, name: "Empty Image Client", phone: "9812345687", occasion: "Party", photoBase64: "", photoType: "image/png", status: "New" }), /Photo is missing/);
assert.throws(() => context.adminCreate({ adminToken: setupLogin.sessionToken, name: "Oversized Image Client", phone: "9812345682", occasion: "Party", photoBase64: Buffer.alloc(5 * 1024 * 1024 + 1).toString("base64"), photoType: "image/jpeg", status: "New" }), /exceeds 5 MB/);
assert.equal(rows.length, rowsBeforeInvalidUploads, "invalid uploads must not append enquiries");
assert.equal(files.length, filesBeforeInvalidUploads, "invalid uploads must not create Drive files");
assert.throws(() => context.adminCreate({ adminToken: "bad", name: "Client", phone: "9812345678", occasion: "Wedding", status: "New" }), /session expired/i);
assert.throws(() => context.adminCreate({ adminToken: "bad", name: "Unauthorized Photo Client", phone: "9812345683", occasion: "Party", photoBase64: smallPng, photoType: "image/png", status: "New" }), /session expired/i);
const expiredLogin = context.adminLogin({ password: newPassword });
cache.delete("DEEPA_ADMIN_SESSION_" + context.hashAdminToken(expiredLogin.sessionToken));
assert.throws(() => context.adminEdit({ adminToken: expiredLogin.sessionToken, enquiryId: imageCreate.enquiryId, name: "Expired Client", phone: "9812345680", occasion: "Engagement", photoBase64: smallPng, photoType: "image/png", status: "New" }), /session expired/i);
assert.equal(files.length, filesBeforeInvalidUploads, "expired sessions cannot upload images");
assert.throws(() => context.adminCreate({ adminToken: setupLogin.sessionToken, name: "", phone: "x", occasion: "", status: "Bad" }), /Customer name/);
assert.throws(() => context.adminEdit({ adminToken: setupLogin.sessionToken, enquiryId: "DUPLICATE OF ENQ-000001", name: "No", phone: "9812345678", occasion: "Wedding", status: "New" }), /Invalid Enquiry ID/);
assert.throws(() => context.adminEdit({ adminToken: setupLogin.sessionToken, enquiryId: "DUPLICATE OF ENQ-000001", name: "No", phone: "9812345678", occasion: "Wedding", photoBase64: smallPng, photoType: "image/png", status: "New" }), /Invalid Enquiry ID/);
assert.equal(files.length, filesBeforeInvalidUploads, "duplicate records cannot trigger image uploads");
const duplicateLogRow = rows.find((row) => row[8] === "Duplicate");
const duplicateLogId = duplicateLogRow[0];
duplicateLogRow[0] = "ENQ-999998";
assert.throws(() => context.adminEdit({ adminToken: setupLogin.sessionToken, enquiryId: "ENQ-999998", name: "Duplicate Customer", phone: "9812345678", occasion: "Wedding", eventDate: "2026-12-20", details: "Attempt image replacement", photoUrl: "", photoBase64: smallPng, photoType: "image/png", status: "New" }), /Duplicate records cannot be edited/);
assert.equal(files.length, filesBeforeInvalidUploads, "backend duplicate-status protection runs before any image upload");
duplicateLogRow[0] = duplicateLogId;
assert.deepEqual(rows[0], header, "photo operations must preserve the header row");
assert.equal(context.adminEdit({ adminToken: setupLogin.sessionToken, enquiryId: crmCreate.enquiryId, name: "Edited Client", phone: "9812345678", occasion: "Wedding", eventDate: "2027-03-14", details: "Updated", photoUrl: "", status: "Confirmed" }).success, true);
assert.deepEqual(rows[0], header, "edit must preserve row 1 headers");
assert.throws(() => context.adminDelete({ adminToken: setupLogin.sessionToken, enquiryId: "DUPLICATE OF ENQ-000001" }), /Invalid Enquiry ID/);
assert.equal(context.adminDelete({ adminToken: setupLogin.sessionToken, enquiryId: crmCreate.enquiryId }).success, true);
assert.equal(rows.some((row) => row[0] === crmCreate.enquiryId), false);
assert.deepEqual(rows[0], header, "delete must preserve row 1 headers");
console.log("Passed admin image create, replace, preserve, clear, MIME/size, authentication, and duplicate-protection tests.");

const chronological = context.adminList({ adminToken: setupLogin.sessionToken }).enquiries;
assert.ok(Date.parse(chronological[0].timestamp) <= Date.parse(chronological[chronological.length - 1].timestamp), "admin list timestamps should be oldest first");

console.log("Passed duplicate regression cases plus admin auth, listing, status validation, and duplicate immutability.");
// Exercise the exact pure filter helper used by the dashboard with combined filters.
const helperSource = fs.readFileSync("src/admin-filter.ts", "utf8");
const helperJs = ts.transpileModule(helperSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const helperModule = { exports: {} };
vm.runInNewContext(helperJs, { exports: helperModule.exports, module: helperModule }, { filename: "src/admin-filter.ts" });
const filterEnquiries = helperModule.exports.filterEnquiries;
const filterRows = [
  { enquiryId: "ENQ-000001", timestamp: "2026-11-01T10:00:00.000Z", name: "Asha Sharma", phone: "9876500001", occasion: "Wedding", eventDate: "2026-12-20", details: "", photoUrl: "", status: "New" },
  { enquiryId: "DUPLICATE OF ENQ-000001", timestamp: "2026-11-02T10:00:00.000Z", name: "Asha Sharma", phone: "9876500001", occasion: "Wedding", eventDate: "2026-12-20", details: "", photoUrl: "", status: "Duplicate" },
  { enquiryId: "legacy-duplicate-ref", timestamp: "2026-11-03T10:00:00.000Z", name: "Meera", phone: "9876500002", occasion: "Reception", eventDate: "2026-12-21", details: "", photoUrl: "", status: "duplicate" },
];
assert.deepEqual(filterEnquiries(filterRows, {}).map((item) => item.enquiryId), filterRows.map((item) => item.enquiryId), "default Entry Type includes New and Duplicate");
assert.deepEqual(filterEnquiries(filterRows, { entryType: "new" }).map((item) => item.enquiryId), ["ENQ-000001"]);
assert.deepEqual(filterEnquiries(filterRows, { entryType: "duplicate" }).map((item) => item.enquiryId), ["DUPLICATE OF ENQ-000001", "legacy-duplicate-ref"]);
assert.deepEqual(filterEnquiries(filterRows, { entryType: "duplicate", query: "asha", status: "Duplicate", occasion: "Wedding", eventDate: "2026-12-20", from: "2026-11-02", to: "2026-11-02" }).map((item) => item.enquiryId), ["DUPLICATE OF ENQ-000001"], "entry type combines with search and every existing filter");
const adminHtml = fs.readFileSync("admin.html", "utf8");
assert.match(adminHtml, /id="entry-type-filter"[^>]*>\s*<option value="all">New and Duplicate<\/option>\s*<option value="new">New<\/option>\s*<option value="duplicate">Duplicate<\/option>/, "Entry Type options and default must match requirements");
const adminSource = fs.readFileSync("src/admin.ts", "utf8");
assert.match(adminSource, /document\.querySelector<HTMLSelectElement>\("#entry-type-filter"\)!\.value="all"/, "Clear Filters restores New and Duplicate");
assert.match(adminSource, /if\(duplicate\)\{const badge=.*?textContent="Duplicate"/s, "duplicate rows render a visible badge");
assert.match(adminSource, /if\(duplicate\)\{actions\.textContent="Read only"/s, "duplicate rows have no edit/delete actions");
assert.match(adminHtml, /name="photoFile" type="file" accept="image\/jpeg,image\/png,image\/webp"/, "admin form accepts the supported image formats");
assert.match(adminHtml, /id="replace-image"/);
assert.match(adminHtml, /id="clear-image"/);
assert.match(adminHtml, /id="photo-preview"/);
assert.match(adminSource, /img\.className="photo-thumb"/, "dashboard displays photo URLs as thumbnails");
assert.match(adminSource, /urlLink\.textContent=r\.photoUrl/, "Image URL column displays the mapped saved URL");
assert.match(adminSource, /urlLink\.target="_blank"/, "saved image URL opens in a new tab");
assert.match(adminSource, /photo\.textContent="No image"/, "empty photo URLs display No image");
assert.match(adminSource, /img\.onerror=\(\)=>\{thumbnailLink\.hidden=true\}/, "broken thumbnails hide only the thumbnail while the URL remains accessible");
assert.doesNotMatch(adminSource, /textContent="Image unavailable"/, "valid photo URLs never add Image unavailable text");
console.log("Passed Entry Type filter, combined filtering, duplicate badge, and read-only UI regressions.");
console.log("The mock batch checks uniqueness and lock use in this harness; it is not a live simultaneous Apps Script concurrency test.");
