const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'production', 'gates', 'visual_reviews.json');
const requestedStage = String(process.argv[2] || '').toUpperCase();

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exitCode = 1;
}

if (!fs.existsSync(manifestPath)) {
  fail('visual review manifest is missing');
  process.exit();
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const reviews = (manifest.reviews || []).filter((review) =>
  !requestedStage || String(review.stage).toUpperCase() === requestedStage
);

if (!reviews.length) {
  fail(`no visual review found for ${requestedStage || 'any stage'}`);
  process.exit();
}

for (const review of reviews) {
  if (!review.reviewer || !review.reviewed_at) {
    fail(`${review.id}: direct reviewer or review date is missing`);
  }

  for (const item of [review.baseline, review.candidate]) {
    const file = path.join(root, item.path);
    if (!fs.existsSync(file)) {
      fail(`${review.id}: missing ${item.path}`);
      continue;
    }
    const actual = sha256(file);
    if (actual !== String(item.sha256).toLowerCase()) {
      fail(`${review.id}: hash mismatch for ${item.path}`);
    }
  }

  for (const relative of review.evidence || []) {
    if (!fs.existsSync(path.join(root, relative))) {
      fail(`${review.id}: missing evidence ${relative}`);
    }
  }

  const criteria = Object.entries(review.criteria || {});
  if (!criteria.length || criteria.some(([, result]) => result !== 'PASS')) {
    fail(`${review.id}: every required visual criterion must be directly reviewed as PASS`);
  }

  console.log(`${review.id}: ${review.status}`);
  console.log(`user approval: ${review.user_approval}`);
}

if (!process.exitCode) {
  console.log('VISUAL_EVIDENCE_PASS: file, hash, reviewer and criteria records are complete.');
  console.log('This does not grant user approval or certify subjective quality automatically.');
}
