/**
 * Vamika's monthly photos: a tiny read-only feed for the family page.
 * Paste into https://script.google.com (New project). FOLDER_ID below is already
 * your "Vamika – Monthly Celebrations" folder. Then
 * Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
 * Copy the /exec URL into vamika/config.js > monthlyPhotos.appsScriptUrl.
 *
 * It lists image files in the folder and in its sub-folders (one level deep
 * is typical: "Month 01", "Month 02", … "Birthday"). It only returns file
 * IDs, names and dates, never the files themselves.
 */
const FOLDER_ID = "1kKVxE5Iv5LTlDain-HumUvSFoioAB5yg";
const CACHE_SECONDS = 600; // Google-side cache, 10 minutes

function doGet() {
  const cache = CacheService.getScriptCache();
  let json = cache.get("files");
  if (!json) {
    const out = [];
    collect_(DriveApp.getFolderById(FOLDER_ID), "", out, 0);
    json = JSON.stringify({ updated: new Date().toISOString(), files: out });
    if (json.length < 90000) cache.put("files", json, CACHE_SECONDS);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function collect_(folder, path, out, depth) {
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (String(f.getMimeType()).indexOf("image/") !== 0) continue;
    out.push({
      id: f.getId(),
      name: f.getName(),
      folder: path,
      created: f.getDateCreated().toISOString(),
      description: f.getDescription() || ""
    });
  }
  if (depth > 1) return;
  const subs = folder.getFolders();
  while (subs.hasNext()) { const s = subs.next(); collect_(s, s.getName(), out, depth + 1); }
}

/** Run once from the editor to check it works (View > Logs). */
function test() { Logger.log(doGet().getContent().slice(0, 1000)); }
