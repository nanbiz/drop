// Writes index.html from template.html with the GitHub key sealed under the
// passcode. Usage: node seal.mjs <passcode> < token-file
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const passcode = process.argv[2];
if (!passcode) throw new Error('usage: node seal.mjs <passcode> < token');
const token = readFileSync(0, 'utf8').trim();
const iterations = 600_000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passcode), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(token)));
const b64 = (array) => Buffer.from(array).toString('base64');
const sealed = JSON.stringify({ iterations, salt: b64(salt), iv: b64(iv), data: b64(data) });
const here = new URL('.', import.meta.url);
writeFileSync(new URL('index.html', here), readFileSync(new URL('template.html', here), 'utf8').replace('__SEALED__', sealed));
