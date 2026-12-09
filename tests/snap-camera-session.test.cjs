/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const source = readFileSync(path.join(__dirname, '../src/assets/components/snap-camera/snapCameraSession.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
});

function fixture(group) {
  const requested = [], stopped = [], subscriptions = [];
  const session = { events: new EventTarget(), async setSource() {}, async applyLens() {}, async play() {}, async pause() {} };
  const repository = { async loadLensGroups() {
    assert.ok(group, 'Studio must be able to receive a Lens before a group exists');
    return group;
  } };
  const kit = { lensRepository: repository, async createSession() { return session; }, async destroy() {} };
  class Push2Web {
    events = new EventTarget();
    subscribe(token, target, repo) {
      assert.equal(target, session);
      assert.equal(repo, repository);
      subscriptions.push(token);
      return { unsubscribe() {} };
    }
  }
  const mediaDevices = { async getUserMedia({ video }) {
    requested.push(video);
    const deviceId = video.deviceId?.exact[0] ?? 'built-in';
    const track = { getSettings: () => ({ deviceId }), stop: () => stopped.push(deviceId) };
    return { getTracks: () => [track], getVideoTracks: () => [track] };
  } };
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, DOMException, navigator: { mediaDevices },
    require(name) {
      if (name === '@snap/push2web') return { Push2Web };
      assert.equal(name, '@snap/camera-kit');
      return { bootstrapCameraKit: async () => kit, Transform2D: {}, createMediaStreamSource: () => ({}) };
    }
  });
  const controller = new AbortController();
  const start = (config, studio) => exports.startSnapCamera({}, config, {
    facing: 'environment', signal: controller.signal, onLensError: assert.fail, studio
  });
  return { start, requested, stopped, subscriptions, controller };
}

test('Studio subscribes using its staging login without a storefront Lens group', async () => {
  const { start, subscriptions } = fixture();
  const handle = await start({ apiToken: 'test' }, { token: 'test-login', onStatus() {} });
  assert.deepEqual(subscriptions, ['test-login']);
  await handle.dispose();
});

test('a camera switch excludes the active webcam even when the browser reports no facing mode', async () => {
  const { start, requested, stopped, controller } = fixture({ lenses: [{ name: 'Utekos TechDown' }], errors: [] });
  const handle = await start({ apiToken: 'test', lensGroupId: 'test-group' });
  await handle.switchCamera('user', ['built-in', 'external']);
  assert.deepEqual(Array.from(requested[1].deviceId.exact), ['external']);
  assert.equal(requested[1].facingMode, 'user');
  controller.abort();
  await handle.dispose();
  assert.deepEqual(stopped, ['built-in', 'external']);
});

test('an empty demo group and a failed Snap lookup produce distinct errors before camera access', async () => {
  const lookupError = new Error('Snap is unavailable');
  const cases = [
    { group: { lenses: [{ name: 'Simple Typing Test' }], errors: [] }, expected: { name: 'LensUnavailable' } },
    { group: { lenses: [], errors: [lookupError] }, expected: lookupError }
  ];
  for (const { group, expected } of cases) {
    const { start, requested } = fixture(group);
    await assert.rejects(start({ apiToken: 'test', lensGroupId: 'test-group' }), expected);
    assert.equal(requested.length, 0);
  }
});
