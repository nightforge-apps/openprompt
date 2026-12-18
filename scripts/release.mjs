// Builds a signed OpenPrompt release and publishes it on GitHub, where installed copies find it and update.
//
//   node scripts/release.mjs "What changed in this version"
//
// Before running: set the new version in src-tauri/tauri.conf.json, package.json and src-tauri/Cargo.toml,
// then commit and push. Needs the update signing key (~/.tauri/openprompt-updater.key, never in the repo)
// and the GitHub CLI signed in as nightforge-apps.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO = 'nightforge-apps/openprompt';
const root = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const conf = JSON.parse(read('src-tauri/tauri.conf.json'));
const version = conf.version;
const tag = `v${version}`;
const notes = (process.argv[2] || '').trim() || `OpenPrompt ${version}`;
const keyFile = process.env.OPENPROMPT_UPDATER_KEY || path.join(os.homedir(), '.tauri', 'openprompt-updater.key');

const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, encoding: 'utf8' }).trim();
const ok = (cmd, args) => spawnSync(cmd, args, { cwd: root, stdio: 'ignore' }).status === 0;
function fail(msg) {
  console.error(`Not released: ${msg}`);
  process.exit(1);
}

// ---- checks
if (!fs.existsSync(keyFile)) fail(`no signing key at ${keyFile}.`);
const pkgVersion = JSON.parse(read('package.json')).version;
const cargoVersion = (read('src-tauri/Cargo.toml').match(/^version = "([^"]+)"/m) || [])[1];
if (pkgVersion !== version || cargoVersion !== version) {
  fail(`versions differ: tauri.conf.json ${version}, package.json ${pkgVersion}, Cargo.toml ${cargoVersion}.`);
}
if (run('git', ['status', '--porcelain', '--untracked-files=no'])) fail('commit your changes first.');
run('git', ['fetch', '-q', 'origin']);
if (run('git', ['rev-parse', 'HEAD']) !== run('git', ['rev-parse', 'origin/main'])) fail('push main to GitHub first.');
const login = run('gh', ['api', 'user', '--jq', '.login']);
if (login !== REPO.split('/')[0]) fail(`the GitHub CLI is signed in as ${login}, not ${REPO.split('/')[0]}.`);
if (ok('gh', ['release', 'view', tag, '--repo', REPO])) fail(`${tag} is already published. Raise the version first.`);

// ---- build and sign
console.log(`Building OpenPrompt ${version}…`);
const env = {
  ...process.env,
  TAURI_SIGNING_PRIVATE_KEY: fs.readFileSync(keyFile, 'utf8'),
  TAURI_SIGNING_PRIVATE_KEY_PASSWORD: process.env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD ?? '',
};
const cli = path.join(root, 'node_modules', '@tauri-apps', 'cli', 'tauri.js');
const build = spawnSync(process.execPath, [cli, 'build'], { cwd: root, env, stdio: 'inherit' });
if (build.status !== 0) fail('the build failed.');

const dir = path.join(root, 'src-tauri', 'target', 'release', 'bundle', 'nsis');
const name = `${conf.productName}_${version}_x64-setup.exe`;
const installer = path.join(dir, name);
if (!fs.existsSync(`${installer}.sig`)) fail(`the build made no signature for ${name}.`);

// latest.json is what installed copies read to find the newest version.
const latest = {
  version,
  notes,
  pub_date: new Date().toISOString(),
  platforms: {
    'windows-x86_64': {
      signature: fs.readFileSync(`${installer}.sig`, 'utf8').trim(),
      url: `https://github.com/${REPO}/releases/download/${tag}/${name}`,
    },
  },
};
const latestFile = path.join(dir, 'latest.json');
fs.writeFileSync(latestFile, `${JSON.stringify(latest, null, 2)}\n`);

// ---- publish
const body = `${notes}

## Install

Download **${name}** below and run it (Windows 10 and 11, 64-bit, no administrator rights needed). If Windows says **Windows protected your PC**, click **More info**, then **Run anyway**: Windows shows this for installers that aren't code-signed.

Already have OpenPrompt 2.1.0 or newer? It offers this update by itself.`;
console.log(`Publishing ${tag}…`);
execFileSync('gh', ['release', 'create', tag, installer, latestFile, '--repo', REPO, '--target', 'main',
  '--title', `OpenPrompt ${version}`, '--notes', body], { cwd: root, stdio: 'inherit' });
console.log(`Released: https://github.com/${REPO}/releases/tag/${tag}`);
