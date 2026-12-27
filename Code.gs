// Google Sheet > Extensions > Apps Script. Paste this, then set SECRET.
const SECRET = 'change-me';
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  if (d.secret !== SECRET) return out({ok: false, error: 'wrong secret'});
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const head = ['time', 'player', 'name', 'student', 'day', 'event', 'detail'];
  const sheet = book.getSheetByName('events') || book.insertSheet('events');
  const clean = v => /^[=+\-@]/.test(v) ? "'" + v : v;
  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  if (sheet.getLastRow() === 0) sheet.appendRow(head);
  sheet.appendRow([new Date()].concat(head.slice(1).map(k => clean(String(d[k] || '')))));
  lock.releaseLock();
  return out({ok: true});
}
