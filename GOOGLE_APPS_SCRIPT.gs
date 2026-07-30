/**
 * INSTITUTE OF MINDUSTRY — Google Apps Script
 * ============================================
 * This script receives form submissions from the landing page
 * and writes them to a Google Sheet.
 *
 * SETUP (one-time):
 * 1. Go to https://script.google.com → New Project
 * 2. Delete the default code and paste ALL of this file
 * 3. Click "Deploy" → "New deployment"
 * 4. Type: Web App
 *    Execute as: Me
 *    Who has access: Anyone
 * 5. Click "Deploy" and copy the URL
 * 6. Paste that URL as SHEET_URL in landing.js
 *
 * Your Google Sheet will have two tabs automatically created:
 *   - "Registrations" — everyone who submitted the registration form
 *   - "Waitlist"      — everyone who joined the waitlist
 */

const SHEET_NAME_REG      = 'Registrations';
const SHEET_NAME_WAITLIST = 'Waitlist';
const SHEET_NAME_TICKETS  = 'Ticket Clicks';

// ← PASTE YOUR GOOGLE SHEET ID HERE
// Find it in your sheet URL: docs.google.com/spreadsheets/d/THIS_PART/edit
const SPREADSHEET_ID = '1qpubcPFW5O8kPvu9LhGTWNMAH6YsHgbszpYT1HwitzQ';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss   = SpreadsheetApp.openById(SPREADSHEET_ID);

    if (data.type === 'registration') {
      const sheet = getOrCreateSheet(ss, SHEET_NAME_REG, [
        'Timestamp', 'Name', 'Email', 'Ticket Type', 'Organization'
      ]);
      sheet.appendRow([
        new Date(data.ts || Date.now()),
        data.name   || '',
        data.email  || '',
        data.ticket || '',
        data.org    || '',
      ]);
    }

    else if (data.type === 'waitlist') {
      const sheet = getOrCreateSheet(ss, SHEET_NAME_WAITLIST, [
        'Timestamp', 'Name', 'Email'
      ]);
      sheet.appendRow([
        new Date(data.ts || Date.now()),
        data.name  || '',
        data.email || '',
      ]);
    }

    else if (data.type === 'ticket_click') {
      const sheet = getOrCreateSheet(ss, SHEET_NAME_TICKETS, [
        'Timestamp', 'Ticket Tier'
      ]);
      sheet.appendRow([
        new Date(data.ts || Date.now()),
        data.tier || '',
      ]);
    }

    return response({ status: 'ok' });

  } catch (err) {
    return response({ status: 'error', message: err.message });
  }
}

/* Creates the sheet + header row if it doesn't already exist */
function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    // Bold the header row
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    // Freeze header row
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function response(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
