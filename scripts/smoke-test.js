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
const msg = baileys.proto.Message.create({ conversation: 'raidenx smoke test' });
const bytes = baileys.proto.Message.encode(msg).finish();
const decoded = baileys.proto.Message.decode(bytes);
assert.strictEqual(decoded.conversation, 'raidenx smoke test');

// custom-message spot checks used by Modded features
for (const name of ['BotProgressIndicatorMetadata', 'WebMessageInfo']) {
  assert.ok(baileys.proto[name], `proto.${name} missing (required by Modded/Socket code)`);
}

console.log('smoke-test: OK');
console.log('  makeWASocket:', typeof makeWASocket);
console.log('  WA version  :', baileys.version.join('.'));
console.log('  proto round-trip: OK');
