const CONFIG = {
  SHEET_NAME: "Enquiries",
  PHOTO_FOLDER: "Deepa Studio Customer Photos",
  NOTIFICATION_EMAIL: "jdeepa890@gmail.com",
  ENQUIRY_COUNTER_PROPERTY: "DEEPA_STUDIO_ENQUIRY_SEQUENCE"
};

function doPost(e) {
  const requestBody = e && e.postData && e.postData.contents;
  if (requestBody) {
    try {
      const parsedBody = JSON.parse(requestBody);
      if (String(parsedBody.action || "").indexOf("admin") === 0) return handleAdminPost(parsedBody);
    } catch (error) {
      if (error && error.message === "Invalid JSON request.") return jsonResponse({ success: false, message: error.message });
    }
  }
  const lock = LockService.getScriptLock();
  let requestToken = "";
  let acceptedEnquiryResult = null;

  try {
    const data = JSON.parse(e.postData.contents);
    requestToken = String(data.requestToken || "").trim();
    if (!/^[a-f0-9]{32}$/i.test(requestToken)) {
      throw new Error("Invalid enquiry request token.");
    }
    // Mark this per-request token as active before waiting for the lock. This
    // prevents the first JSONP poll from mistaking an in-flight POST for an
    // expired token. Each customer has a unique cache key; no shared status.
    cacheEnquiryResult(requestToken, { pending: true });
    lock.waitLock(10000);

    // Validate required fields
    const name = String(data.name || "").trim();
    const phone = String(data.phone || "").trim();
    const occasion = String(data.occasion || "").trim();

    if (!name || !phone || !occasion) {
      throw new Error("Name, phone and occasion are required.");
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
      throw new Error("Invalid phone number.");
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(CONFIG.SHEET_NAME);

    if (!sheet) {
      throw new Error("Enquiries sheet not found.");
    }

    // Check existing records while holding the script lock. This happens
    // before ID allocation, photo upload, row append, or email notification.
    const duplicate = findPotentialDuplicate(sheet, phone, occasion, data.eventDate || "");
    if (duplicate) {
      const duplicateTimestamp = new Date();
      let duplicatePhotoUrl = "";
      let duplicatePhotoError = false;
      if (data.photoBase64) {
        try {
          duplicatePhotoUrl = uploadEnquiryPhoto(
            data.photoBase64,
            data.photoType,
            "DUPLICATE-" + duplicateTimestamp.getTime() + "-" + Utilities.getUuid().replace(/-/g, "")
          );
        } catch (photoError) {
          duplicatePhotoError = true;
        }
      }
      sheet.appendRow([
        "DUPLICATE OF " + duplicate.enquiryId,
        duplicateTimestamp,
        name,
        phone,
        occasion,
        data.eventDate || "",
        data.details || "",
        duplicatePhotoUrl,
        "Duplicate"
      ]);

      const duplicateResult = {
        success: false,
        duplicate: true,
        existingEnquiryId: duplicate.enquiryId,
        existingCustomerName: duplicate.customerName,
        existingOccasion: duplicate.occasion,
        existingEventDate: duplicate.eventDate,
        existingTimestamp: duplicate.timestamp,
        message: duplicatePhotoError
          ? "Duplicate enquiry recorded, but its reference photo could not be saved."
          : "A recent enquiry with the same phone number, occasion and event date already exists."
      };
      cacheEnquiryResult(requestToken, duplicateResult);
      return jsonResponse(duplicateResult);
    }

    // The script lock is held while the sheet and property counter are read,
    // the enquiry is appended, and the counter is updated.
    const nextEnquiry = getNextEnquiryId(sheet);
    const enquiryId = nextEnquiry.id;
    const timestamp = new Date();

    // Upload optional reference photo
    let photoUrl = "";

    if (data.photoBase64) {
      photoUrl = uploadEnquiryPhoto(data.photoBase64, data.photoType, enquiryId);
    }

    // Append a new row only. Existing enquiry records and IDs are not changed.
    sheet.appendRow([
      enquiryId,
      timestamp,
      name,
      phone,
      occasion,
      data.eventDate || "",
      data.details || "",
      photoUrl,
      "New"
    ]);

    // The row is now authoritative. Establish and cache success immediately,
    // before any later operation (including the counter update) can fail.
    const successResult = {
      success: true,
      duplicate: false,
      enquiryId: enquiryId,
      message: "Enquiry saved successfully."
    };
    acceptedEnquiryResult = successResult;
    cacheEnquiryResult(requestToken, successResult);

    // Persist after the row is appended. If the script stops between these
    // operations, the next ID is still recovered from the existing sheet.
    PropertiesService.getScriptProperties().setProperty(
      CONFIG.ENQUIRY_COUNTER_PROPERTY,
      String(nextEnquiry.sequence)
    );

    // Send email notification to studio owner
    if (
      CONFIG.NOTIFICATION_EMAIL &&
      CONFIG.NOTIFICATION_EMAIL !== "YOUR_EMAIL@gmail.com"
    ) {
      MailApp.sendEmail({
        to: CONFIG.NOTIFICATION_EMAIL,
        subject: "New Customer Enquiry - " + enquiryId,
        body:
          "New enquiry received at Deepa Studio.\n\n" +
          "Enquiry ID: " + enquiryId + "\n" +
          "Name: " + name + "\n" +
          "Phone: " + phone + "\n" +
          "Occasion: " + occasion + "\n" +
          "Event Date: " + (data.eventDate || "Not provided") + "\n" +
          "Design Details: " + (data.details || "Not provided") + "\n" +
          "Reference Photo: " + (photoUrl || "Not provided") + "\n\n" +
          "Please contact the customer."
      });
    }

    return jsonResponse(successResult);

  } catch (error) {
    // Once the row has been appended, notification errors must not make the
    // website report that the enquiry was rejected or invite a retry.
    if (acceptedEnquiryResult) {
      cacheEnquiryResult(requestToken, acceptedEnquiryResult);
      return jsonResponse(acceptedEnquiryResult);
    }
    const errorResult = {
      success: false,
      duplicate: false,
      message: error.message
    };
    cacheEnquiryResult(requestToken, errorResult);
    return jsonResponse(errorResult);

  } finally {
    if (lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

/** Admin calls use POST for credentials/data and the existing per-token JSONP poll for results. */
function handleAdminPost(data) {
  const requestToken = String(data.requestToken || "").trim();
  if (!/^[a-f0-9]{32}$/i.test(requestToken)) return jsonResponse({ success: false, message: "Invalid request token." });
  cacheEnquiryResult(requestToken, { pending: true });
  try {
    const action = String(data.action || "");
    let result;
    if (action === "adminLogin") result = adminLogin(data);
    else if (action === "adminList") result = adminList(data);
    else if (action === "adminUpdateStatus") result = adminUpdateStatus(data);
    else if (action === "adminCreate") result = adminCreate(data);
    else if (action === "adminEdit") result = adminEdit(data);
    else if (action === "adminDelete") result = adminDelete(data);
    else if (action === "adminDesignList") result = adminDesignList(data);
    else if (action === "adminDesignCreate") result = adminDesignCreate(data);
    else if (action === "adminDesignEdit") result = adminDesignEdit(data);
    else if (action === "adminDesignDelete") result = adminDesignDelete(data);
    else throw new Error("Unknown admin action.");
    cacheEnquiryResult(requestToken, result);
    return jsonResponse(result);
  } catch (error) {
    const result = { success: false, message: error.message || "Admin request failed." };
    cacheEnquiryResult(requestToken, result);
    return jsonResponse(result);
  }
}

const DESIGN_SHEET_NAME = "Designs";
const DESIGN_PHOTO_FOLDER_NAME = "Deepa Studio Product Photos";
const DESIGN_HEADERS = ["Design ID", "Created At", "Title", "Category", "Description Bullets", "Featured", "Active", "Variants"];
function getDesignSheet(){const ss=SpreadsheetApp.getActiveSpreadsheet();let sh=ss.getSheetByName(DESIGN_SHEET_NAME);if(!sh)sh=ss.insertSheet(DESIGN_SHEET_NAME);if(sh.getLastRow()===0)sh.appendRow(DESIGN_HEADERS);return sh}
function getProductPhotoFolder(){const it=DriveApp.getFoldersByName(DESIGN_PHOTO_FOLDER_NAME);return it.hasNext()?it.next():DriveApp.createFolder(DESIGN_PHOTO_FOLDER_NAME)}
function validateDesign(data){const title=String(data.title||"").trim(),category=String(data.category||"").trim(),description=Array.isArray(data.bullets)?data.bullets.map(v=>String(v||"").trim()).filter(Boolean):[];if(!title||title.length>120)throw new Error("Design title is required (max 120 characters).");if(!category||category.length>80)throw new Error("Design category is required (max 80 characters).");if(description.length>20||description.some(v=>v.length>500))throw new Error("Design bullet details are invalid.");if(!Array.isArray(data.variants)||data.variants.length<1||data.variants.length>20)throw new Error("Add 1 to 20 color/style variants.");const variants=data.variants.map(v=>{const color=String(v.color||"").trim(),style=String(v.style||"").trim();let images=Array.isArray(v.images)?v.images:[];if(!color||!style||images.length>8)throw new Error("Each variant needs a color, style, and up to 8 images.");images=images.map(image=>{if(image.photoBase64){const url=uploadProductPhoto(image.photoBase64,image.photoType);return {url:url,fileId:url.match(/[?&]id=([^&]+)/)?.[1]||""}}const url=String(image.url||"").trim();if(!/^https:\/\//i.test(url))throw new Error("Variant image URL must use HTTPS.");return {url:url,fileId:String(image.fileId||"")}});if(!images.length)throw new Error("Each variant needs at least one image.");return {color:color,style:style,images:images}});return {title:title,category:category,bullets:description,featured:data.featured===true,active:data.active!==false,variants:variants}}
function productImageUrl(url){const value=String(url||"").trim();const match=value.match(/\/d\/([A-Za-z0-9_-]+)/)||value.match(/[?&]id=([A-Za-z0-9_-]+)/);return match?"https://drive.google.com/thumbnail?id="+match[1]+"&sz=w1200":value}
function uploadProductPhoto(base64,type){const name="PRODUCT-"+Date.now()+"-"+Utilities.getUuid().replace(/-/g,"");const url=uploadEnquiryPhoto(base64,type,name);const id=url.match(/\/d\/([^/]+)/)?.[1]||url.match(/[?&]id=([^&]+)/)?.[1];if(!id)throw new Error("Could not resolve uploaded product image.");const file=DriveApp.getFileById(id);file.moveTo(getProductPhotoFolder());file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);return "https://drive.google.com/thumbnail?id="+id+"&sz=w1200"}
function adminDesignList(data){requireAdminSession(data.adminToken);const sh=getDesignSheet(),last=sh.getLastRow();const designs=last<2?[]:sh.getRange(2,1,last-1,8).getValues().map(r=>({designId:String(r[0]),createdAt:r[1] instanceof Date?r[1].toISOString():String(r[1]||""),title:String(r[2]||""),category:String(r[3]||""),bullets:JSON.parse(String(r[4]||"[]")),featured:r[5]===true||String(r[5]).toLowerCase()==="true",active:r[6]===true||String(r[6]).toLowerCase()==="true",variants:JSON.parse(String(r[7]||"[]")).map(v=>({...v,images:(v.images||[]).map(i=>({...i,url:productImageUrl(i.url)}))}))}));return {success:true,designs:designs}}
function adminDesignCreate(data){requireAdminSession(data.adminToken);const lock=LockService.getScriptLock();lock.waitLock(10000);try{const d=validateDesign(data),id="DSN-"+Utilities.getUuid().replace(/-/g,"").slice(0,16).toUpperCase(),sh=getDesignSheet();sh.appendRow([id,new Date(),d.title,d.category,JSON.stringify(d.bullets),d.featured,d.active,JSON.stringify(d.variants)]);return {success:true,designId:id}}finally{lock.releaseLock()}}
function adminDesignEdit(data){requireAdminSession(data.adminToken);const id=String(data.designId||"");if(!/^DSN-[A-F0-9]{16}$/i.test(id))throw new Error("Invalid design ID.");const lock=LockService.getScriptLock();lock.waitLock(10000);try{const sh=getDesignSheet(),last=sh.getLastRow(),ids=last<2?[]:sh.getRange(2,1,last-1,1).getDisplayValues().flat(),index=ids.indexOf(id);if(index<0)throw new Error("Design not found.");const d=validateDesign(data);sh.getRange(index+2,3,1,6).setValues([[d.title,d.category,JSON.stringify(d.bullets),d.featured,d.active,JSON.stringify(d.variants)]]);return {success:true,designId:id}}finally{lock.releaseLock()}}
function adminDesignDelete(data){requireAdminSession(data.adminToken);const id=String(data.designId||"");if(!/^DSN-[A-F0-9]{16}$/i.test(id))throw new Error("Invalid design ID.");const lock=LockService.getScriptLock();lock.waitLock(10000);try{const sh=getDesignSheet(),last=sh.getLastRow(),ids=last<2?[]:sh.getRange(2,1,last-1,1).getDisplayValues().flat(),index=ids.indexOf(id);if(index<0)throw new Error("Design not found.");const row=sh.getRange(index+2,1,1,8).getValues()[0],variants=JSON.parse(String(row[7]||"[]"));variants.forEach(v=>(v.images||[]).forEach(image=>{if(image.fileId)try{DriveApp.getFileById(image.fileId).setTrashed(true)}catch(e){}}));sh.deleteRow(index+2);return {success:true,designId:id}}finally{lock.releaseLock()}}
function getPublicDesigns(){const sh=getDesignSheet(),last=sh.getLastRow();if(last<2)return {success:true,designs:[],featured:[]};const designs=sh.getRange(2,1,last-1,8).getValues().filter(r=>r[6]===true||String(r[6]).toLowerCase()==="true").map(r=>({designId:String(r[0]),title:String(r[2]||""),category:String(r[3]||""),bullets:JSON.parse(String(r[4]||"[]")),featured:r[5]===true||String(r[5]).toLowerCase()==="true",active:true,variants:JSON.parse(String(r[7]||"[]")).map(v=>({...v,images:(v.images||[]).map(i=>({...i,url:productImageUrl(i.url)}))}))}));return {success:true,designs:designs,featured:designs.filter(d=>d.featured)}}

function adminLogin(data) {
  const password = String(data.password || "");
  const properties = PropertiesService.getScriptProperties();
  const salt = properties.getProperty("DEEPA_ADMIN_PASSWORD_SALT");
  const expectedHash = properties.getProperty("DEEPA_ADMIN_PASSWORD_HASH");
  if (!salt || !expectedHash || !password || !constantTimeEquals(hashAdminPassword(password, salt), expectedHash)) {
    throw new Error("Invalid admin password.");
  }
  const sessionToken = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  CacheService.getScriptCache().put("DEEPA_ADMIN_SESSION_" + hashAdminToken(sessionToken), "1", 14400);
  return { success: true, sessionToken: sessionToken, expiresInSeconds: 14400 };
}

function requireAdminSession(token) {
  const value = String(token || "");
  if (!/^[a-f0-9]{64}$/i.test(value) || CacheService.getScriptCache().get("DEEPA_ADMIN_SESSION_" + hashAdminToken(value)) !== "1") {
    throw new Error("Admin session expired. Please sign in again.");
  }
}

function adminList(data) {
  requireAdminSession(data.adminToken);
  const sheet = getEnquiriesSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: true, enquiries: [] };
  const values = sheet.getRange(2, 1, lastRow - 1, 9).getValues();
  const enquiries = values.map(function (row) {
    return {
      enquiryId: String(row[0] || ""), timestamp: toValidDate(row[1]) ? toValidDate(row[1]).toISOString() : "", name: String(row[2] || ""),
      phone: String(row[3] || ""), occasion: String(row[4] || ""), eventDate: normalizeEventDate(row[5]),
      details: String(row[6] || ""), photoUrl: String(row[7] || ""), status: String(row[8] || "New")
    };
  }).sort(function (a, b) {
    const timeOrder = (Date.parse(a.timestamp) || 0) - (Date.parse(b.timestamp) || 0);
    return timeOrder || a.enquiryId.localeCompare(b.enquiryId);
  });
  return { success: true, enquiries: enquiries };
}

function adminUpdateStatus(data) {
  requireAdminSession(data.adminToken);
  const enquiryId = String(data.enquiryId || "").trim();
  const status = String(data.status || "").trim();
  const allowedStatuses = ["New", "Contacted", "Confirmed", "Completed", "Cancelled"];
  if (!/^ENQ-\d{6,}$/i.test(enquiryId)) throw new Error("Invalid Enquiry ID.");
  if (allowedStatuses.indexOf(status) < 0) throw new Error("Invalid status value.");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getEnquiriesSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) throw new Error("Enquiry not found.");
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() !== enquiryId) continue;
      const rowNumber = i + 2;
      const currentStatus = String(sheet.getRange(rowNumber, 9).getValue() || "").trim();
      if (currentStatus.toLowerCase() === "duplicate") throw new Error("Duplicate records cannot be updated.");
      sheet.getRange(rowNumber, 9).setValue(status);
      return { success: true, enquiryId: enquiryId, status: status };
    }
    throw new Error("Enquiry not found.");
  } finally {
    lock.releaseLock();
  }
}

function validateAdminEnquiry(data, includeStatus) {
  const name = String(data.name || "").trim();
  const phone = String(data.phone || "").trim();
  const occasion = String(data.occasion || "").trim();
  const eventDate = String(data.eventDate || "").trim();
  const details = String(data.details || "").trim();
  const photoUrl = String(data.photoUrl || "").trim();
  if (name.length < 2 || name.length > 100) throw new Error("Customer name must be 2 to 100 characters.");
  if (!/^[0-9+\-\s()]{7,20}$/.test(phone) || phone.replace(/\D/g, "").length < 7 || phone.replace(/\D/g, "").length > 15) throw new Error("Enter a valid phone number.");
  if (!occasion || occasion.length > 80) throw new Error("Occasion is required.");
  if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) throw new Error("Enter a valid event date.");
  if (details.length > 1000) throw new Error("Design details must be 1,000 characters or fewer.");
  if (!data.photoBase64 && data.clearPhoto !== true && photoUrl && !/^https:\/\//i.test(photoUrl)) throw new Error("Photo URL must use HTTPS.");
  const status = String(data.status || "New").trim();
  if (includeStatus && ["New", "Contacted", "Confirmed", "Completed", "Cancelled"].indexOf(status) < 0) throw new Error("Invalid status value.");
  return [name, phone, occasion, eventDate, details, photoUrl, status];
}

function resolveAdminPhotoUrl(data, existingUrl) {
  if (data.clearPhoto === true) return "";
  if (data.photoBase64) return uploadEnquiryPhoto(data.photoBase64, data.photoType, "ADMIN-" + Utilities.getUuid().replace(/-/g, ""));
  if (data.photoType) throw new Error("Photo is missing or exceeds 5 MB.");
  const suppliedUrl = String(data.photoUrl || "").trim();
  return suppliedUrl || String(existingUrl || "");
}

function adminCreate(data) {
  requireAdminSession(data.adminToken);
  const fields = validateAdminEnquiry(data, true);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getEnquiriesSheet();
    if (findPotentialDuplicate(sheet, fields[1], fields[2], fields[3])) throw new Error("A matching enquiry already exists; duplicate prevention blocked this create.");
    const next = getNextEnquiryId(sheet);
    const timestamp = new Date();
    const photoUrl = resolveAdminPhotoUrl(data, "");
    sheet.appendRow([next.id, timestamp, fields[0], fields[1], fields[2], fields[3], fields[4], photoUrl, fields[6]]);
    PropertiesService.getScriptProperties().setProperty(CONFIG.ENQUIRY_COUNTER_PROPERTY, String(next.sequence));
    return { success: true, enquiryId: next.id, timestamp: timestamp.toISOString(), message: "Enquiry created." };
  } finally { lock.releaseLock(); }
}

function adminEdit(data) {
  requireAdminSession(data.adminToken);
  const enquiryId = String(data.enquiryId || "").trim();
  if (!/^ENQ-\d{6,}$/i.test(enquiryId)) throw new Error("Invalid Enquiry ID.");
  const fields = validateAdminEnquiry(data, true);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const rowNumber = findAdminRowById(getEnquiriesSheet(), enquiryId);
    const sheet = getEnquiriesSheet();
    const current = sheet.getRange(rowNumber, 1, 1, 9).getValues()[0];
    if (String(current[8] || "").trim().toLowerCase() === "duplicate") throw new Error("Duplicate records cannot be edited.");
    const photoUrl = resolveAdminPhotoUrl(data, String(current[7] || ""));
    sheet.getRange(rowNumber, 3, 1, 7).setValues([[fields[0], fields[1], fields[2], fields[3], fields[4], photoUrl, fields[6]]]);
    return { success: true, enquiryId: enquiryId, message: "Enquiry updated." };
  } finally { lock.releaseLock(); }
}

function adminDelete(data) {
  requireAdminSession(data.adminToken);
  const enquiryId = String(data.enquiryId || "").trim();
  if (!/^ENQ-\d{6,}$/i.test(enquiryId)) throw new Error("Invalid Enquiry ID.");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getEnquiriesSheet();
    const rowNumber = findAdminRowById(sheet, enquiryId);
    const status = String(sheet.getRange(rowNumber, 9).getValue() || "").trim();
    if (status.toLowerCase() === "duplicate") throw new Error("Duplicate records cannot be deleted.");
    sheet.deleteRow(rowNumber);
    return { success: true, enquiryId: enquiryId, message: "Enquiry deleted." };
  } finally { lock.releaseLock(); }
}

function findAdminRowById(sheet, enquiryId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) throw new Error("Enquiry not found.");
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() !== enquiryId) continue;
    if (/^DUPLICATE OF /i.test(enquiryId)) throw new Error("Duplicate records cannot be changed.");
    return i + 2;
  }
  throw new Error("Enquiry not found.");
}

function getEnquiriesSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) throw new Error("Enquiries sheet not found.");
  return sheet;
}

function hashAdminPassword(password, salt) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + password)).replace(/=+$/, "");
}

function hashAdminToken(token) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)).replace(/=+$/, "");
}

function constantTimeEquals(left, right) {
  const a = String(left || "");
  const b = String(right || "");
  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) difference |= (a.charCodeAt(i % (a.length || 1)) || 0) ^ (b.charCodeAt(i % (b.length || 1)) || 0);
  return difference === 0;
}

/** Configure admin credentials from the one-time Script Property setup secret. */
function configureDeepaStudioAdminPassword() {
  const properties = PropertiesService.getScriptProperties();
  const password = properties.getProperty("DEEPA_ADMIN_SETUP_PASSWORD");
  if (typeof password !== "string" || password.length < 12) {
    throw new Error("Password must be a string of at least 12 characters. No password was saved.");
  }
  const salt = Utilities.getUuid() + Utilities.getUuid();
  const passwordHash = hashAdminPassword(password, salt);
  properties.setProperties({
    DEEPA_ADMIN_PASSWORD_SALT: salt,
    DEEPA_ADMIN_PASSWORD_HASH: passwordHash
  });
  properties.deleteProperty("DEEPA_ADMIN_SETUP_PASSWORD");
}

/** JSONP status bridge for browsers that cannot read the no-cors POST body. */
function doGet(e) {
  const params = e && e.parameter ? e.parameter : {};
  if (String(params.action || "") === "publicDesigns") {
    const callback = String(params.callback || "");
    if (!/^DeepaStudioCatalogCallbacks\.cb_[a-f0-9]{16,64}$/i.test(callback)) return ContentService.createTextOutput("/* invalid callback */").setMimeType(ContentService.MimeType.JAVASCRIPT);
    const result = getPublicDesigns();
    return ContentService.createTextOutput(callback + "(" + JSON.stringify(result) + ");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  const requestToken = String(params.requestToken || "");
  const callback = String(params.callback || "");
  const callbackMatch = callback.match(/^DeepaStudioEnquiryCallbacks\.cb_([a-f0-9]{32})$/i);

  if (!/^[a-f0-9]{32}$/i.test(requestToken) || !callbackMatch || callbackMatch[1].toLowerCase() !== requestToken.toLowerCase()) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: "Invalid status request." }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const cached = CacheService.getScriptCache().get(getEnquiryCacheKey(requestToken));
  const result = cached
    ? JSON.parse(cached)
    : { pending: true };
  return ContentService
    .createTextOutput(callback + "(" + JSON.stringify(result) + ");")
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function jsonResponse(result) {
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function getEnquiryCacheKey(requestToken) {
  return "DEEPA_ENQUIRY_RESULT_" + requestToken.toLowerCase();
}

function cacheEnquiryResult(requestToken, result) {
  if (!requestToken || !/^[a-f0-9]{32}$/i.test(requestToken)) return;
  CacheService.getScriptCache().put(getEnquiryCacheKey(requestToken), JSON.stringify(result), 600);
}

function findPotentialDuplicate(sheet, phone, occasion, eventDate) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 1) return null;

  const rows = sheet.getRange(1, 1, lastRow, 9).getValues();
  const normalizedPhone = normalizePhoneNumber(phone);
  const normalizedOccasion = String(occasion || "").trim().toLowerCase();
  const normalizedIncomingDate = normalizeEventDate(eventDate);
  const now = new Date();
  const oneDayMs = 24 * 60 * 60 * 1000;

  for (let index = rows.length - 1; index >= 0; index--) {
    const row = rows[index];
    if (String(row[8] || "").trim().toLowerCase() === "duplicate") continue;
    if (normalizePhoneNumber(row[3]) !== normalizedPhone) continue;
    if (String(row[4] || "").trim().toLowerCase() !== normalizedOccasion) continue;

    let isDuplicate = false;
    if (normalizedIncomingDate) {
      isDuplicate = normalizeEventDate(row[5]) === normalizedIncomingDate;
    } else {
      const existingTimestamp = toValidDate(row[1]);
      const ageMs = existingTimestamp ? now.getTime() - existingTimestamp.getTime() : -1;
      isDuplicate = ageMs >= 0 && ageMs <= oneDayMs;
    }

    if (isDuplicate) {
      return {
        enquiryId: String(row[0] || ""),
        timestamp: formatExistingTimestamp(row[1]),
        customerName: String(row[2] || ""),
        occasion: String(row[4] || ""),
        eventDate: normalizeEventDate(row[5])
      };
    }
  }

  return null;
}


function normalizePhoneNumber(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.indexOf("0091") === 0 && digits.length === 14) {
    digits = digits.slice(4);
  } else if (digits.indexOf("91") === 0 && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.charAt(0) === "0" && digits.length === 11) {
    digits = digits.slice(1);
  }
  return digits;
}

function normalizeEventDate(value) {
  if (value instanceof Date && !isNaN(value.getTime())) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd");
  }

  const text = String(value || "").trim();
  if (!text) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;

  const parsed = toValidDate(text);
  return parsed
    ? Utilities.formatDate(parsed, Session.getScriptTimeZone(), "yyyy-MM-dd")
    : text.toLowerCase();
}

function toValidDate(value) {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  if (value === null || value === undefined || value === "") return null;
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function formatExistingTimestamp(value) {
  const date = toValidDate(value);
  return date
    ? Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss")
    : String(value || "");
}

/**
 * Finds the next sequential ID using both the persistent script property and
 * every existing ENQ ID in column A. Legacy DS IDs are intentionally ignored.
 */
function getNextEnquiryId(sheet) {
  const properties = PropertiesService.getScriptProperties();
  const storedValue = Number(properties.getProperty(CONFIG.ENQUIRY_COUNTER_PROPERTY) || 0);
  const storedCounter = Number.isSafeInteger(storedValue) && storedValue > 0
    ? storedValue
    : 0;

  let highestSheetSequence = 0;
  const lastRow = sheet.getLastRow();

  if (lastRow > 0) {
    const ids = sheet.getRange(1, 1, lastRow, 1).getDisplayValues();

    ids.forEach(function (row) {
      const match = String(row[0]).trim().match(/^ENQ-(\d+)$/i);
      if (match) {
        const sequence = Number(match[1]);
        if (Number.isSafeInteger(sequence) && sequence > highestSheetSequence) {
          highestSheetSequence = sequence;
        }
      }
    });
  }

  const nextSequence = Math.max(storedCounter, highestSheetSequence) + 1;
  if (!Number.isSafeInteger(nextSequence)) {
    throw new Error("The enquiry ID sequence has exceeded the supported range.");
  }

  return {
    id: "ENQ-" + String(nextSequence).padStart(6, "0"),
    sequence: nextSequence
  };
}

function getOrCreatePhotoFolder() {
  const folders = DriveApp.getFoldersByName(CONFIG.PHOTO_FOLDER);

  if (folders.hasNext()) {
    return folders.next();
  }

  return DriveApp.createFolder(CONFIG.PHOTO_FOLDER);
}

function uploadEnquiryPhoto(photoBase64, photoType, filePrefix) {
  const raw = String(photoBase64 || "");
  const maxPhotoBytes = 5 * 1024 * 1024;
  let base64 = raw;
  let dataUriMime = "";
  if (raw.indexOf(",") >= 0 || /^data:/i.test(raw)) {
    const match = raw.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/i);
    if (!match) throw new Error("Malformed image data URI.");
    dataUriMime = match[1].toLowerCase();
    base64 = match[2];
  }
  if (!base64 || base64.length > Math.ceil(maxPhotoBytes / 3) * 4) throw new Error("Photo is missing or exceeds 5 MB.");
  const mimeType = String(photoType || "").trim().toLowerCase();
  const extensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  if (!extensions[mimeType]) throw new Error("Unsupported photo format.");
  if (dataUriMime && dataUriMime !== mimeType) throw new Error("Photo MIME type does not match the data URI.");
  if (base64.length % 4 !== 0 || /[^A-Za-z0-9+/=]/.test(base64) || /=/.test(base64.slice(0, -2)) || /={3,}$/.test(base64)) throw new Error("Malformed base64 image data.");
  const bytes = Utilities.base64Decode(base64);
  if (!bytes.length || bytes.length > maxPhotoBytes) throw new Error("Photo is missing or exceeds 5 MB.");
  if (Utilities.base64Encode(bytes).replace(/=+$/, "") !== base64.replace(/=+$/, "")) throw new Error("Malformed base64 image data.");
  const startsWith = function (signature) {
    if (bytes.length < signature.length) return false;
    for (let i = 0; i < signature.length; i++) if ((bytes[i] & 255) !== signature[i]) return false;
    return true;
  };
  let signatureMatches = false;
  if (mimeType === "image/jpeg") signatureMatches = startsWith([0xFF, 0xD8, 0xFF]);
  else if (mimeType === "image/png") signatureMatches = startsWith([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  else if (mimeType === "image/webp") signatureMatches = startsWith([0x52, 0x49, 0x46, 0x46]) && bytes.length >= 12 && startsWithAt(bytes, 8, [0x57, 0x45, 0x42, 0x50]);
  if (!signatureMatches) throw new Error("Image file signature does not match the declared MIME type.");
  const blob = Utilities.newBlob(bytes, mimeType, filePrefix + "." + extensions[mimeType]);
  return getOrCreatePhotoFolder().createFile(blob).getUrl();
}

function startsWithAt(bytes, offset, signature) {
  if (bytes.length < offset + signature.length) return false;
  for (let i = 0; i < signature.length; i++) if ((bytes[offset + i] & 255) !== signature[i]) return false;
  return true;
}
