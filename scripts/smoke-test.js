// Smoke test: load the CJS entry, verify core exports and a proto round-trip.
// Run after `npm install`:  npm test
const assert = require('assert');
const baileys = require('../lib/index.js');

const makeWASocket = baileys.default || baileys.makeWASocket;
assert.strictEqual(typeof makeWASocket, 'function', 'makeWASocket/default export missing');
assert.strictEqual(typeof baileys.useMultiFileAuthState, 'function', 'useMultiFileAuthState missing');
assert.ok(baileys.proto && baileys.proto.Message, 'proto.Message missing');
assert.deepStrictEqual(baileys.version, [2, 3000, 1060042243], `unexpected WA version: ${baileys.version}`);

// proto encode/decode round-trip (conversation message)
const msg = baileys.proto.Message.create({ conversation: 'idam smoke test' });
const bytes = baileys.proto.Message.encode(msg).finish();
const decoded = baileys.proto.Message.decode(bytes);
assert.strictEqual(decoded.conversation, 'idam smoke test');

// custom-message spot checks used by Modded features
for (const name of ['BotProgressIndicatorMetadata', 'WebMessageInfo']) {
  assert.ok(baileys.proto[name], `proto.${name} missing (required by Modded/Socket code)`);
}

console.log('smoke-test: OK');
console.log('  makeWASocket:', typeof makeWASocket);
console.log('  WA version  :', baileys.version.join('.'));
console.log('  proto round-trip: OK');

// ---- IDAM 2.0 checks ----
const pkg = require('../package.json');
assert.strictEqual(pkg.name, '@kazehayadev1/idam-baileys', 'package must be rebranded to idam-baileys');
assert.strictEqual(pkg.version, '2.0.0');
assert.strictEqual(typeof baileys.RateLimitQueue, 'function', 'RateLimitQueue missing');
assert.strictEqual(typeof baileys.UsernameMappingStore, 'function', 'UsernameMappingStore missing');
assert.strictEqual(baileys.validateUsername('valid_user1').isValid, true);
assert.strictEqual(baileys.validateUsername('whatsapp').isValid, false);
assert.ok(baileys.CHAT_THEME_PRESETS && baileys.CHAT_THEME_PRESETS.pink, 'chat theme presets missing');
assert.strictEqual(baileys.NEWSLETTER_MEDIA_PATH_MAP.sticker, '/newsletter/newsletter-sticker');
(async () => {
  const theme = await baileys.prepareChatThemeMessage({ reset: true });
  assert.strictEqual(theme.protocolMessage.chatThemeSetting.clearTheme, true);
  const carousel = await baileys.generateWAMessageContent({ text: 'x', carousel: [{ title: 'A', buttons: [{ buttonId: '1', displayText: 'One' }] }] }, {});
  assert.strictEqual(carousel.interactiveMessage.carouselMessage.cards.length, 1);
  const q = new baileys.RateLimitQueue({ messagesPerSecond: 1000, concurrency: 1 });
  const order = [];
  await Promise.all([1, 2, 3].map(i => q.add(async () => { order.push(i); })));
  assert.deepStrictEqual(order, [1, 2, 3]);
  const mem = {};
  const ks = { get: async (t, ids) => { const d = {}; for (const id of ids) d[id] = mem[t + ':' + id] ?? null; return d; }, set: async (data) => { for (const t in data) for (const id in data[t]) { if (data[t][id] == null) delete mem[t + ':' + id]; else mem[t + ':' + id] = data[t][id]; } } };
  const ums = new baileys.UsernameMappingStore(ks);
  await ums.storeMapping('someuser', '12345:2@lid');
  assert.strictEqual(await ums.getLIDForUsername('someuser'), '12345@lid');
  assert.strictEqual(await ums.getUsernameForLID('12345@lid'), 'someuser');
  console.log('smoke-test: IDAM 2.0 checks OK');
})().catch(e => { console.error(e); process.exit(1); });
