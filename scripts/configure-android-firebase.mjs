import fs from 'node:fs';
import path from 'node:path';

const ANDROID_APP_ID = 'com.smartlearn.app';
const FIREBASE_PROJECT_ID = 'kakarot-chat';

function parseCandidate(name, raw) {
  const value = String(raw || '').replace(/^\uFEFF/, '').trim();
  if (!value) return { name, config: null, error: 'empty value' };

  try {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { name, config: parsed };
    }
  } catch {}

  const compact = value.replace(/^base64:/i, '').replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!compact || !/^[A-Za-z0-9+/]*={0,2}$/.test(compact) || compact.length % 4 === 1) {
    return { name, config: null, error: 'not valid JSON or Base64' };
  }

  try {
    const padded = compact.replace(/=+$/, '') + '='.repeat((4 - compact.replace(/=+$/, '').length % 4) % 4);
    const decoded = Buffer.from(padded, 'base64').toString('utf8').replace(/^\uFEFF/, '').trim();
    const parsed = JSON.parse(decoded);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return { name, config: parsed };
  } catch {}

  return { name, config: null, error: 'not valid JSON or Base64 JSON' };
}

function validate(config) {
  if (config.project_info?.project_id !== FIREBASE_PROJECT_ID) {
    return 'Firebase project must be kakarot-chat';
  }

  const clients = Array.isArray(config.client) ? config.client : [];
  const androidApp = clients.find(item =>
    item.client_info?.android_client_info?.package_name === ANDROID_APP_ID
  );

  if (!androidApp) return 'google-services.json has no Android app for com.smartlearn.app';

  const oauthClients = Array.isArray(androidApp.oauth_client) ? androidApp.oauth_client : [];
  if (!oauthClients.some(item => item.client_type === 1)) {
    return 'Android OAuth client is missing; register the APK signing SHA-1 in Firebase and download a fresh config';
  }

  return null;
}

const variablesPath = path.join('android', 'variables.gradle');
if (!fs.existsSync(variablesPath)) throw new Error('Capacitor did not generate android/variables.gradle');
let variables = fs.readFileSync(variablesPath, 'utf8');
if (!variables.includes('rgcfaIncludeGoogle')) {
  if (!/ext\s*\{/.test(variables)) throw new Error('Could not locate ext block in android/variables.gradle');
  variables = variables.replace(/ext\s*\{/, "ext {\n    rgcfaIncludeGoogle = true\n    androidxCredentialsVersion = '1.3.0'");
  fs.writeFileSync(variablesPath, variables);
}

const secrets = [
  ['GOOGLE_SERVICES_JSON', process.env.GOOGLE_SERVICES_JSON],
  ['GOOGLE_SERVICES_JSON_BASE64', process.env.GOOGLE_SERVICES_JSON_BASE64]
].filter(([, value]) => String(value || '').trim().length > 0);

if (secrets.length === 0) {
  console.warn('::warning::Firebase Android config is not supplied. APK build can continue, but native Google sign-in requires GOOGLE_SERVICES_JSON for project kakarot-chat and package com.smartlearn.app.');
  process.exit(0);
}

const diagnostics = [];
let selected = null;
for (const [name, value] of secrets) {
  const candidate = parseCandidate(name, value);
  if (!candidate.config) {
    diagnostics.push(name + ': ' + candidate.error);
    continue;
  }
  const problem = validate(candidate.config);
  if (problem) {
    diagnostics.push(name + ': ' + problem);
    continue;
  }
  selected = candidate.config;
  console.log('Validated Firebase project, Android package, and Android OAuth client using ' + name + '.');
  break;
}

if (!selected) {
  throw new Error('No Firebase config secret passed validation: ' + diagnostics.join(' | '));
}

const appConfigPath = path.join('android', 'app', 'google-services.json');
fs.writeFileSync(appConfigPath, JSON.stringify(selected, null, 2));

const rootGradlePath = path.join('android', 'build.gradle');
let rootGradle = fs.readFileSync(rootGradlePath, 'utf8');
if (!rootGradle.includes('com.google.gms:google-services')) {
  const match = rootGradle.match(/dependencies\s*\{/);
  if (!match || match.index == null) throw new Error('Could not add Google Services classpath to android/build.gradle');
  const index = match.index + match[0].length;
  rootGradle = rootGradle.slice(0, index) +
    "\n        classpath 'com.google.gms:google-services:4.4.2'" +
    rootGradle.slice(index);
  fs.writeFileSync(rootGradlePath, rootGradle);
}

const appGradlePath = path.join('android', 'app', 'build.gradle');
let appGradle = fs.readFileSync(appGradlePath, 'utf8');
if (!appGradle.includes("com.google.gms.google-services")) {
  appGradle += "\n\napply plugin: 'com.google.gms.google-services'\n";
  fs.writeFileSync(appGradlePath, appGradle);
}

console.log('Native Firebase configuration installed for com.smartlearn.app.');
