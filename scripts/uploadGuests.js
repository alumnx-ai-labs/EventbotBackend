require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const XLSX = require('xlsx');
const path = require('path');
const Guest = require('../models/Guest');

// ── helpers ────────────────────────────────────────────────────────────────────

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function generateShortcode() {
  let code = '';
  for (let i = 0; i < 7; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

async function uniqueShortcode() {
  let code;
  let exists = true;
  while (exists) {
    code = generateShortcode();
    exists = await Guest.exists({ shortcode: code });
  }
  return code;
}

// Map raw Excel column headers → schema field names
function mapRow(raw) {
  return {
    guest_id: raw['guest_id'] || null,
    name: raw['name'] || null,
    first_name: raw['first_name'] || null,
    last_name: raw['last_name'] || null,
    email: raw['email'] || null,
    phone_number: raw['phone_number'] != null ? String(raw['phone_number']) : null,
    created_at: raw['created_at'] ? new Date(raw['created_at']) : null,
    approval_status: raw['approval_status'] || null,
    checked_in_at: raw['checked_in_at'] ? new Date(raw['checked_in_at']) : null,
    utm_source: raw['utm_source'] || null,
    qr_code_url: raw['qr_code_url'] || null,
    amount: raw['amount'] != null ? Number(raw['amount']) : null,
    amount_tax: raw['amount_tax'] != null ? Number(raw['amount_tax']) : null,
    amount_discount: raw['amount_discount'] != null ? Number(raw['amount_discount']) : null,
    currency: raw['currency'] || null,
    coupon_code: raw['coupon_code'] || null,
    eth_address: raw['eth_address'] || null,
    solana_address: raw['solana_address'] || null,
    survey_response_rating:
      raw['survey_response_rating'] != null ? Number(raw['survey_response_rating']) : null,
    survey_response_feedback: raw['survey_response_feedback'] || null,
    ticket_type_id: raw['ticket_type_id'] || null,
    ticket_name: raw['ticket_name'] || null,
    linkedin: raw['Your LinkedIn profile'] || null,
    expectations:
      raw['What are your top 3 expectations from attending this AI event?'] || null,
    how_can_help:
      raw[
        'How do you think you, your products or services can help the participants attending this AI event?'
      ] || null,
    about_you:
      raw[
        'Share any other details about you which will help the other participants in this AI event discover you and connect with you.'
      ] || null,
    is_startup: raw['Are you from a Startup?'] || null,
    job_openings:
      raw[
        'Do you wish to share any openings in AI and Data Science at your Startup or Corporate Firm?'
      ] || null,
    job_links:
      raw[
        'If yes to the previous question, please share the links to the Job Descriptions (JDs) or send an email to support@alumnx.com'
      ] || null,
    pass_type: raw['PassType'] || null,
    years_of_experience:
      raw['YearsOfExperience'] != null ? Number(raw['YearsOfExperience']) : null,
  };
}

// ── main ───────────────────────────────────────────────────────────────────────

async function upload(filePath) {
  const wb = XLSX.readFile(filePath);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws); // objects keyed by header row

  console.log(`\nFile loaded: ${path.basename(filePath)}`);
  console.log(`Total rows to process: ${rows.length}\n`);

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB\n');

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const raw of rows) {
    const data = mapRow(raw);
    const guestId = data.guest_id;

    if (!guestId) {
      console.log('⚠  Row skipped — no guest_id found');
      skipped++;
      continue;
    }

    const existing = await Guest.findOne({ guest_id: guestId });

    if (existing) {
      // Build update object: only fill in fields that are currently blank/null
      const blankFieldUpdate = {};
      for (const [key, value] of Object.entries(data)) {
        if (key === 'guest_id' || key === 'shortcode') continue;
        if (value !== null && value !== '' && (existing[key] === null || existing[key] === '')) {
          blankFieldUpdate[key] = value;
        }
      }

      if (Object.keys(blankFieldUpdate).length > 0) {
        await Guest.updateOne({ guest_id: guestId }, { $set: blankFieldUpdate });
        console.log(`↻  Updated blank fields for guest_id: ${guestId}`);
        updated++;
      } else {
        console.log(`–  Skipped (already complete): ${guestId}`);
        skipped++;
      }
    } else {
      // New guest — generate shortcode and insert
      data.shortcode = await uniqueShortcode();
      await Guest.create(data);
      console.log(`✔  Inserted: ${data.name} (${guestId}) → shortcode: ${data.shortcode}`);
      inserted++;
    }
  }

  console.log('\n─────────────────────────────────────');
  console.log(`✔  Inserted : ${inserted}`);
  console.log(`↻  Updated  : ${updated}`);
  console.log(`–  Skipped  : ${skipped}`);
  console.log('─────────────────────────────────────\n');

  await mongoose.disconnect();
  console.log('Done.');
}

// ── entry ──────────────────────────────────────────────────────────────────────

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: node scripts/uploadGuests.js <path-to-file.xlsx|.csv>');
  process.exit(1);
}

upload(path.resolve(filePath)).catch((err) => {
  console.error('Upload failed:', err.message);
  process.exit(1);
});
