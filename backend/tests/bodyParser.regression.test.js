// SEC-02 regression coverage for the JSON/compressed request-body path (express.json -> body-parser).
//
// WHAT THIS IS: robustness + dependency-guard tests. WHAT THIS IS NOT: a reproducer for GHSA-27r3-jxmh-p828.
// No deterministic reproducer of that advisory's crash is available here (13 earlier probes did not reproduce it),
// so nothing in this file claims to detect the vulnerability behaviourally. The *version guard* is the evidence that the
// patched release is installed; the behavioural tests show normal and invalid bodies are still handled and the server
// keeps answering.
//
// SAFETY: no database is used or contacted. The server under test runs in a THROWAWAY CHILD PROCESS on a loopback ephemeral
// port with a fake query function and no DATABASE_URL, so an unexpected process crash fails an assertion here instead of
// taking down the test runner. Nothing is written to the repository (the child script lives in the OS temp directory).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(here, '..');
const require = createRequire(import.meta.url);

// ---------------------------------------------------------------- dependency guard (deterministic)
const parseVer = (v) => v.split('-')[0].split('.').map((n) => Number.parseInt(n, 10));
const gte = (a, b) => { const x = parseVer(a); const y = parseVer(b); for (let i = 0; i < 3; i += 1) { if (x[i] !== y[i]) return x[i] > y[i]; } return true; };

// Resolve body-parser the way Express itself does (from Express's own directory), not from the project root.
const expressDir = path.dirname(require.resolve('express/package.json'));
const bodyParserPkg = JSON.parse(fs.readFileSync(require.resolve('body-parser/package.json', { paths: [expressDir] }), 'utf8'));

test('dependency guard: Express resolves a patched body-parser (>= 2.4.0, same major)', () => {
  assert.ok(gte(bodyParserPkg.version, '2.4.0'), `body-parser ${bodyParserPkg.version} is older than 2.4.0 (GHSA-27r3-jxmh-p828 affects >=2.0.0 <2.4.0)`);
  assert.equal(parseVer(bodyParserPkg.version)[0], 2, 'must stay on the 2.x line that Express 5 declares (^2.2.1)');
});

test('dependency guard: Express still declares a body-parser 2.x range that admits the patched release', () => {
  const expressPkg = JSON.parse(fs.readFileSync(path.join(expressDir, 'package.json'), 'utf8'));
  assert.match(expressPkg.dependencies['body-parser'], /^\^2\./);
});

// ---------------------------------------------------------------- throwaway server in a child process
let child; let port; let tmp; let exited = null; let stderr = '';
before(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kfc-bp-'));
  const script = path.join(tmp, 'server.mjs');
  const appUrl = pathToFileURL(path.join(backendRoot, 'src', 'app.js')).href;
  const dbUrl = pathToFileURL(path.join(backendRoot, 'src', 'config', 'database.js')).href;
  fs.writeFileSync(script, `
    process.env.NODE_ENV = 'test';
    delete process.env.DATABASE_URL;
    const { createApp } = await import(${JSON.stringify(appUrl)});
    const { __setQueryImpl } = await import(${JSON.stringify(dbUrl)});
    __setQueryImpl(async () => ({ rows: [{ server_time: 'fake' }] }));
    const s = createApp().listen(0, '127.0.0.1', () => console.log('PORT ' + s.address().port));
  `);
  const env = { ...process.env, NODE_ENV: 'test' }; delete env.DATABASE_URL;
  child = spawn(process.execPath, [script], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stderr.on('data', (d) => { stderr += d; });
  child.on('exit', (code, signal) => { exited = { code, signal }; });
  port = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('test server did not start')), 10000);
    child.stdout.on('data', (d) => { const m = /PORT (\d+)/.exec(String(d)); if (m) { clearTimeout(t); resolve(Number(m[1])); } });
    child.on('exit', () => { clearTimeout(t); reject(new Error(`test server exited early: ${stderr.slice(0, 200)}`)); });
  });
});
after(() => { if (child && exited === null) child.kill(); if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

const request = ({ method = 'POST', path: p = '/api/no-such-route', headers = {}, body } = {}) => new Promise((resolve, reject) => {
  const req = http.request({ host: '127.0.0.1', port, path: p, method, headers: { ...headers, ...(body ? { 'content-length': Buffer.byteLength(body) } : {}) }, timeout: 8000 }, (res) => {
    const chunks = []; res.on('data', (c) => chunks.push(c));
    res.on('end', () => { const text = Buffer.concat(chunks).toString('utf8'); let json = null; try { json = JSON.parse(text); } catch { /* non-JSON */ } resolve({ status: res.statusCode, json, text }); });
  });
  req.on('error', reject); req.on('timeout', () => { req.destroy(new Error('request timed out')); });
  if (body) req.end(body); else req.end();
});
const JSON_CT = { 'content-type': 'application/json' };
const payload = Buffer.from(JSON.stringify({ hello: 'world' }));
const stillAlive = async () => { const r = await request({ method: 'GET', path: '/health' }); return r.status === 200 && exited === null; };

// ---------------------------------------------------------------- normal behaviour retained
test('normal JSON body is parsed and falls through to routing (404 envelope for an unrouted path)', async () => {
  const r = await request({ headers: JSON_CT, body: payload });
  assert.equal(r.status, 404);
  assert.equal(r.json.error.code, 'ROUTE_NOT_FOUND');
});

test('read-only API: JSON POST to a real GET-only route is still not served', async () => {
  const r = await request({ path: '/api/budget/2013%2F14', headers: JSON_CT, body: payload });
  assert.equal(r.status, 404);
});

test('health endpoint answers with the documented envelope', async () => {
  const r = await request({ method: 'GET', path: '/health' });
  assert.equal(r.status, 200);
  assert.equal(r.json.success, true);
});

test('malformed JSON is rejected with a 4xx error envelope (not a crash)', async () => {
  const r = await request({ headers: JSON_CT, body: '{"bad": ' });
  assert.equal(r.status, 400);
  assert.equal(r.json.success, false);
  assert.ok(await stillAlive());
});

test('the 1 MB JSON limit is unchanged (413 for an oversized body)', async () => {
  const r = await request({ headers: JSON_CT, body: JSON.stringify({ pad: 'x'.repeat(1_200_000) }) });
  assert.equal(r.status, 413);
  assert.equal(r.json.success, false);
  assert.ok(await stillAlive());
});

// ---------------------------------------------------------------- compressed bodies: current behaviour (inflate stays enabled)
for (const [name, encoding, compress] of [
  ['gzip', 'gzip', zlib.gzipSync], ['deflate', 'deflate', zlib.deflateSync], ['brotli', 'br', zlib.brotliCompressSync],
]) {
  test(`valid ${name}-compressed JSON is still accepted (current behaviour; inflate is not disabled)`, async () => {
    const r = await request({ headers: { ...JSON_CT, 'content-encoding': encoding }, body: compress(payload) });
    assert.equal(r.status, 404, `expected the body to be parsed and routing to answer 404, got ${r.status} ${r.text.slice(0, 100)}`);
    assert.equal(r.json.error.code, 'ROUTE_NOT_FOUND');
  });
}

test('an unsupported Content-Encoding is rejected with 415', async () => {
  const r = await request({ headers: { ...JSON_CT, 'content-encoding': 'x-unknown' }, body: payload });
  assert.equal(r.status, 415);
  assert.ok(await stillAlive());
});

// ---------------------------------------------------------------- invalid compressed bodies: handled, server keeps serving
test('a corrupt gzip body is rejected with 400 and the server keeps answering', async () => {
  const r = await request({ headers: { ...JSON_CT, 'content-encoding': 'gzip' }, body: Buffer.from('this is not gzip data at all') });
  assert.equal(r.status, 400);
  assert.equal(r.json.success, false);
  assert.ok(await stillAlive());
});

test('a truncated gzip body is rejected without terminating the server', async () => {
  const gz = zlib.gzipSync(payload);
  const r = await request({ headers: { ...JSON_CT, 'content-encoding': 'gzip' }, body: gz.subarray(0, gz.length - 6) });
  assert.ok(r.status >= 400 && r.status < 500, `unexpected status ${r.status}`);
  assert.ok(await stillAlive());
});

// Trailing bytes after a compressed frame: the shape described by GHSA-27r3-jxmh-p828. NOT a CVE reproducer (see header).
// Asserts only what must always hold: a valid HTTP response is returned and the process is still alive and serving.
for (const [name, encoding, frame] of [
  ['gzip', 'gzip', zlib.gzipSync(payload)], ['deflate', 'deflate', zlib.deflateSync(payload)], ['brotli', 'br', zlib.brotliCompressSync(payload)],
]) {
  for (const [trailName, trailer] of [['14 junk bytes', Buffer.from('TRAILING-BYTES')], ['8 zero bytes', Buffer.alloc(8)]]) {
    test(`${name} frame followed by ${trailName}: the server responds and keeps serving`, async () => {
      const r = await request({ headers: { ...JSON_CT, 'content-encoding': encoding }, body: Buffer.concat([frame, trailer]) });
      assert.ok(r.status >= 200 && r.status < 600, `no valid HTTP response (${r.status})`);
      await new Promise((resolve) => setTimeout(resolve, 150)); // give a delayed failure time to surface
      assert.equal(exited, null, `server process exited: ${JSON.stringify(exited)} ${stderr.slice(0, 200)}`);
      assert.ok(await stillAlive());
    });
  }
}

test('after every invalid request above, the server still answers normal requests', async () => {
  assert.ok(await stillAlive());
  const r = await request({ headers: JSON_CT, body: payload });
  assert.equal(r.status, 404);
});
