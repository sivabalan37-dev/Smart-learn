const ITERATIONS = 210000;
const HASH_NAME = 'SHA-256';

function toHex(bytes) {
  return Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
}

function fromHex(value) {
  if (typeof value !== 'string' || !/^(?:[0-9a-f]{2})+$/i.test(value)) {
    throw new Error('Stored PIN record is invalid.');
  }
  return new Uint8Array(value.match(/.{2}/g).map(part => parseInt(part, 16)));
}

async function derive(pin, salt, iterations) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure browser cryptography is unavailable. Open Smart Learn using HTTPS.');
  }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: HASH_NAME }, key, 256
  ));
}

export function isPasscodeValid(value) {
  return typeof value === 'string' && value.trim().length >= 6 && value.length <= 64;
}

export async function createPinRecord(pin) {
  if (!isPasscodeValid(pin)) throw new Error('Use a passcode between 6 and 64 characters.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(pin, salt, ITERATIONS);
  return { version: 1, algorithm: 'PBKDF2-SHA256', iterations: ITERATIONS, salt: toHex(salt), hash: toHex(hash) };
}

export async function verifyPin(pin, record) {
  if (!isPasscodeValid(pin) || !record || record.version !== 1 ||
      record.algorithm !== 'PBKDF2-SHA256' ||
      !Number.isInteger(record.iterations) || record.iterations < 100000 || record.iterations > 1000000) return false;
  try {
    const expected = fromHex(record.hash);
    const actual = await derive(pin, fromHex(record.salt), record.iterations);
    if (expected.length !== actual.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected[i] ^ actual[i];
    return diff === 0;
  } catch { return false; }
}
