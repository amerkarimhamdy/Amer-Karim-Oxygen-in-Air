import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const A = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('air that loses 21 of 100 is 21 per cent oxygen', () => {
  const r = A.fromVolumeChange(100, 79);
  near(r.oxygenVolume, 21);
  near(r.percent, 21);
});

test('a smaller loss is a smaller percentage', () => {
  near(A.fromVolumeChange(50, 40).percent, 20);
  near(A.fromVolumeChange(200, 158).percent, 21);
});

test('the oxygen in a volume of air, its moles and its mass', () => {
  const r = A.oxygenIn(100, 21);
  near(r.oxygenVolume, 21);
  near(r.moles, 0.875);
  near(r.mass, 28);
});

test('the iron that removes that oxygen', () => {
  const r = A.ironFor(100, 21);
  near(r.molesOxygen, 0.875);
  near(r.molesIron, 0.875 * 4 / 3);
  near(r.massIron, 0.875 * 4 / 3 * 55.85);
  near(r.massOxygen, 28);
});

test('the percentage a known mass of iron accounts for, and the round trip', () => {
  const r = A.percentForIron(100, 65.15833333333335);
  near(r.percent, 21, 1e-6);
  const back = A.ironFor(100, r.percent);
  near(back.massIron, 65.15833333333335, 1e-6);
});

test('a small mass of iron removes a small share of the oxygen', () => {
  const r = A.percentForIron(100, 0.65);
  assert.ok(r.percent < 1);
  assert.ok(r.percent > 0);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => A.fromVolumeChange(100, 101), /الحجم زاد/);
  assert.throws(() => A.fromVolumeChange(100, 100), /مفيش تغير في الحجم/);
  assert.throws(() => A.fromVolumeChange(0, 10), /الحجم الابتدائي لازم يكون أكبر من صفر/);
  assert.throws(() => A.fromVolumeChange(100, -1), /موجب أو صفر/);
  assert.throws(() => A.oxygenIn(100, 0), /النسبة لازم تكون أكبر من صفر وأقل من 100/);
  assert.throws(() => A.oxygenIn(100, 100), /النسبة لازم تكون أكبر من صفر وأقل من 100/);
  assert.throws(() => A.ironFor(0, 21), /حجم الهوا لازم يكون أكبر من صفر/);
  assert.throws(() => A.percentForIron(1, 100), /أكبر من اللي الهوا ده يشيله/);
  assert.throws(() => A.fromVolumeChange('100', 79), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.AirOxygen.fromVolumeChange, 'function');
  near(sandbox.AirOxygen.fromVolumeChange(100, 79).percent, 21);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not work the moles out itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /AirOxygen\.fromVolumeChange/);
  assert.match(page, /AirOxygen\.oxygenIn/);
  assert.match(page, /AirOxygen\.ironFor/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /55\.85|32\b|\b24\b/);
});
