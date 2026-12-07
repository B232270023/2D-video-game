const assert = require('node:assert/strict');

const baseUrl = process.argv[2] ?? 'http://127.0.0.1:3000';

async function get(path) {
  return fetch(new URL(path, baseUrl), { signal: AbortSignal.timeout(5000) });
}

async function smoke() {
  const home = await get('/');
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Нийлбэр олох/);
  console.log('PASS: web form loads');

  const health = await get('/health');
  assert.equal(health.status, 200);
  const healthBody = await health.json();
  assert.equal(healthBody.status, 'ok');
  assert.ok(healthBody.hostname);
  console.log('PASS: running container is healthy');

  const valid = await get('/api/sum?a=12&b=8');
  assert.equal(valid.status, 200);
  const sum = await valid.json();
  assert.deepEqual([sum.a, sum.b, sum.result], [12, 8, 20]);
  console.log('PASS: 12 + 8 = 20');

  for (const path of ['/api/sum?a=abc&b=8', '/api/sum?a=12', '/api/sum?a=1e308&b=1e308']) {
    const invalid = await get(path);
    assert.equal(invalid.status, 400, path);
    assert.equal(typeof (await invalid.json()).error, 'string', path);
    console.log(`PASS: rejects ${path}`);
  }
}

smoke().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
