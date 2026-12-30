// Submit a build to App Store review as a new version, release held
// for xian's button (releaseType MANUAL). Only on xian's word for that
// build and that store text ("yes", 2026-12-30, for 1.1.1 (46)): it
// puts a version in front of Apple and, once released, every user.
// 1.0 and 1.1 were submitted by hand; this makes the steps the same.
//
// Usage: SCRATCHPAD=<scratchpad with jsonwebtoken> \
//          node scripts/asc-submit.mjs <version> <build> <whats-new.txt> [--check]
// --check: read only. Prints the versions and review submissions.
//
// Steps: make the version (or reuse one being prepared), attach the
// build, set What's New, open a review submission, add the version,
// submit, then read everything back. Each step prints what it did.
// The store text goes through the same check as a tester note.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { findTesterNoteProblems } from './tester-note.mjs';

const check = process.argv.includes('--check');
const [version, buildNumber, textFile] = process.argv.slice(2).filter(a => a !== '--check');
if (!version || !buildNumber || (!check && !textFile)) {
  console.error('usage: node scripts/asc-submit.mjs <version> <build> <whats-new.txt> [--check]');
  process.exit(1);
}
let whatsNew = null;
if (textFile) {
  whatsNew = readFileSync(textFile, 'utf8').trim();
  const problems = findTesterNoteProblems(whatsNew);
  if (problems.length) {
    console.error(`Not submitted. ${textFile} is not fit for the store:`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
}

const require = createRequire(
  (process.env.SCRATCHPAD ?? (() => { throw new Error('Set SCRATCHPAD to this session\'s scratchpad (where jsonwebtoken is installed).'); })()) + '/'
);
const jwt = require('jsonwebtoken');
const KEY_ID = 'D96QY6RRB3';
const ISSUER = '4d7298e0-7bf2-4f1f-a541-cccfe6281485';
const APP_ID = '6787158379';
const P8 = `${process.env.HOME}/.appstoreconnect/private_keys/AuthKey_${KEY_ID}.p8`;
const token = jwt.sign(
  { iss: ISSUER, aud: 'appstoreconnect-v1', exp: Math.floor(Date.now() / 1000) + 900 },
  readFileSync(P8, 'utf8'),
  { algorithm: 'ES256', keyid: KEY_ID },
);
const api = async (path, init = {}) => {
  const res = await fetch(`https://api.appstoreconnect.apple.com/v1${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...init.headers },
  });
  const body = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${init.method ?? 'GET'} ${path} → ${res.status}: ${JSON.stringify(body.errors ?? body).slice(0, 600)}`);
  return body;
};
const send = (method, path, data) => api(path, { method, body: JSON.stringify({ data }) });

const readBack = async () => {
  const vs = await api(`/apps/${APP_ID}/appStoreVersions?limit=10`);
  for (const v of vs.data) {
    const b = await api(`/appStoreVersions/${v.id}/build`).catch(() => ({ data: null }));
    console.log(`version ${v.attributes.versionString}: ${v.attributes.appVersionState ?? v.attributes.appStoreState}, release ${v.attributes.releaseType}, build ${b.data?.attributes?.version ?? 'none'}`);
  }
  const rs = await api(`/apps/${APP_ID}/reviewSubmissions?limit=10`);
  for (const r of rs.data) console.log(`review submission: ${r.attributes.state}, submitted ${r.attributes.submittedDate ?? 'not yet'}`);
  return { vs, rs };
};

if (check) { await readBack(); process.exit(0); }

const builds = await api(`/builds?filter[app]=${APP_ID}&filter[preReleaseVersion.version]=${version}&filter[version]=${buildNumber}&limit=1`);
const build = builds.data[0];
if (!build) throw new Error(`build ${version} (${buildNumber}) not found`);
if (build.attributes.processingState !== 'VALID') throw new Error(`build is ${build.attributes.processingState}, not VALID`);

// 1 · the version
const all = await api(`/apps/${APP_ID}/appStoreVersions?limit=20`);
let ver = all.data.find(v => v.attributes.versionString === version);
if (ver && !['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED'].includes(ver.attributes.appVersionState)) {
  throw new Error(`version ${version} exists and is ${ver.attributes.appVersionState}; nothing to submit`);
}
if (!ver) {
  ver = (await send('POST', '/appStoreVersions', {
    type: 'appStoreVersions',
    attributes: { platform: 'IOS', versionString: version, releaseType: 'MANUAL' },
    relationships: { app: { data: { type: 'apps', id: APP_ID } } },
  })).data;
  console.log(`1 · version ${version} created, release MANUAL`);
} else {
  await send('PATCH', `/appStoreVersions/${ver.id}`, { type: 'appStoreVersions', id: ver.id, attributes: { releaseType: 'MANUAL' } });
  console.log(`1 · version ${version} already being prepared; release set to MANUAL`);
}

// 2 · the build
await send('PATCH', `/appStoreVersions/${ver.id}/relationships/build`, { type: 'builds', id: build.id });
console.log(`2 · build ${buildNumber} attached`);

// 3 · What's New
const locs = await api(`/appStoreVersions/${ver.id}/appStoreVersionLocalizations`);
for (const loc of locs.data) {
  await send('PATCH', `/appStoreVersionLocalizations/${loc.id}`, { type: 'appStoreVersionLocalizations', id: loc.id, attributes: { whatsNew } });
  console.log(`3 · What's New set on ${loc.attributes.locale} (${whatsNew.length} chars)`);
}
if (!locs.data.length) throw new Error('the new version has no localization to carry the text');

// 4 · the review submission: reuse an open one, else make one
const open = await api(`/apps/${APP_ID}/reviewSubmissions?filter[state]=READY_FOR_REVIEW&limit=5`);
let sub = open.data[0];
if (!sub) {
  sub = (await send('POST', '/reviewSubmissions', {
    type: 'reviewSubmissions',
    attributes: { platform: 'IOS' },
    relationships: { app: { data: { type: 'apps', id: APP_ID } } },
  })).data;
}
const items = await api(`/reviewSubmissions/${sub.id}/items`);
if (!items.data.length) {
  await send('POST', '/reviewSubmissionItems', {
    type: 'reviewSubmissionItems',
    relationships: {
      reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.id } },
      appStoreVersion: { data: { type: 'appStoreVersions', id: ver.id } },
    },
  });
}
console.log('4 · review submission holds the version');

// 5 · submit
const done = await send('PATCH', `/reviewSubmissions/${sub.id}`, { type: 'reviewSubmissions', id: sub.id, attributes: { submitted: true } });
console.log(`5 · submitted: state ${done.data.attributes.state}`);

console.log('--- read back');
await readBack();
