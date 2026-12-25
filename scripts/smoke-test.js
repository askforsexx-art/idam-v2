



const assert = require('assert');
const baileys = require('../lib/index.js');

const makeWASocket = baileys.default || baileys.makeWASocket;
assert.strictEqual(typeof makeWASocket, 'function', 'makeWASocket/default export missing');
assert.strictEqual(typeof baileys.useMultiFileAuthState, 'function', 'useMultiFileAuthState missing');
assert.ok(baileys.proto && baileys.proto.Message, 'proto.Message missing');
assert.deepStrictEqual(baileys.version, [2, 3000, 1060042243], `unexpected WA version: ${baileys.version}`);



const msg = baileys.proto.Message.create({ conversation: 'idam smoke test' });
const bytes = baileys.proto.Message.encode(msg).finish();
const decoded = baileys.proto.Message.decode(bytes);
assert.strictEqual(decoded.conversation, 'idam smoke test');



for (const name of ['BotProgressIndicatorMetadata', 'WebMessageInfo']) {
  assert.ok(baileys.proto[name], `proto.${name} missing (required by Modded/Socket code)`);
}

console.log('smoke-test: OK');
console.log('  makeWASocket:', typeof makeWASocket);
console.log('  WA version  :', baileys.version.join('.'));
console.log('  proto round-trip: OK');



const pkg = require('../package.json');
assert.strictEqual(pkg.name, '@askforsexx-art/idam-baileys', 'package must be rebranded to @askforsexx-art/idam-baileys');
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
  

  assert.strictEqual(typeof baileys.readViewOnce, 'function', 'readViewOnce missing');
  assert.strictEqual(typeof baileys.handleViewOnce, 'function', 'handleViewOnce missing');
  assert.strictEqual(typeof baileys.makeAutoFollow, 'function', 'makeAutoFollow missing');
  assert.strictEqual(typeof baileys.getViewOnceMedia, 'function', 'getViewOnceMedia missing');
  assert.deepStrictEqual(baileys.Browsers.android(), ['Android', 'Chrome', '13']);
  assert.strictEqual(baileys.isAndroidBrowser(['Android', 'Chrome', '13']), true);
  assert.strictEqual(baileys.getPairingCodePlatform(['Ubuntu', 'Chrome', '22'], true).id, 'e');
  const voInfo = baileys.viewOnceInfo({ viewOnceMessage: { message: { imageMessage: { mimetype: 'image/jpeg', viewOnce: true } } } });
  assert.strictEqual(voInfo.type, 'image'); assert.strictEqual(voInfo.hasMedia, false);
  assert.strictEqual(baileys.isViewOnceContent({ conversation: 'x' }), false);
  assert.strictEqual(baileys.DEFAULT_CONNECTION_CONFIG.viewOnce.spoofAndroid, false);
  assert.deepStrictEqual(baileys.DEFAULT_CONNECTION_CONFIG.autoFollowChannels, []);
  const voMeta = baileys.getViewOnceInfo({ viewOnceMessageV2: { message: { imageMessage: { viewOnce: true, mediaKey: Buffer.alloc(32) } } } });
  assert.strictEqual(voMeta.version, 'v2'); assert.strictEqual(voMeta.wrapped, true);
  const stripped = baileys.stripQuotedViewOnceMedia({ key: { id: '1' }, message: { viewOnceMessage: { message: { imageMessage: { viewOnce: true, mediaKey: Buffer.alloc(32), directPath: '/v/x.enc', caption: 'c' } } } } });
  assert.strictEqual(stripped.message.viewOnceMessage.message.imageMessage.mediaKey, undefined);
  assert.strictEqual(baileys.shouldSkipPlaceholderResend('view_once_unavailable_fanout'), true);
  assert.strictEqual(baileys.shouldSkipPlaceholderResend('view_once_unavailable_fanout', { placeholderResend: true }), false);
  const stubMsg = baileys.buildViewOnceUnavailableMessage({ remoteJid: '1@s.whatsapp.net', id: 'X' }, 'view_once_unavailable_fanout');
  assert.strictEqual(stubMsg.key.isViewOnce, true); assert.deepStrictEqual(stubMsg.messageStubParameters, ['VIEW_ONCE_UNAVAILABLE']);
  const aliasMap = baileys.createPdoAliasMap(2);
  aliasMap.register('A', '3EB0A'); aliasMap.register('B', '3EB0B');
  assert.strictEqual(aliasMap.get('3EB0A'), 'A');
  assert.strictEqual(baileys.normalizeNewsletterJid('12345'), '12345@newsletter');
  assert.strictEqual(baileys.normalizeNewsletterJid('abc@lid'), null);
  assert.strictEqual(baileys.resolveSpoofAndroid({ viewOnce: { spoofAndroid: { scope: 'login' } } }, 'pairing'), null);
  assert.strictEqual(baileys.resolveSpoofAndroid({ viewOnce: { spoofAndroid: true } }, 'login').device, 'Pixel 9');
  const androidLogin = baileys.generateLoginNode('1@s.whatsapp.net', { version: [2, 3000, 1060042243], browser: baileys.Browsers.android(), countryCode: 'US' });
  assert.strictEqual(androidLogin.userAgent.device, 'Pixel 9'); assert.strictEqual(androidLogin.userAgent.platform, 0);
  const inlineVo = await baileys.generateWAMessageContent({ text: 'hi', viewOnce: true, viewOnceVersion: 'inline' }, {});
  assert.strictEqual(inlineVo.extendedTextMessage.viewOnce, true);
  const wrappedVo = await baileys.generateWAMessageContent({ text: 'hi', viewOnce: true }, {});
  const linkMsg = await baileys.generateWAMessageContent({ text: 'see here', links: ['https://example.com'] }, {});
  assert.ok(linkMsg.botForwardedMessage?.message?.richResponseMessage, 'links shorthand missing');
  const splitMsg = await baileys.generateWAMessageContent({ splitPayment: { splitId: 's1', total: 1000, currency: 'INR', participants: [{ jid: '2@s.whatsapp.net', amount: 500 }] } }, {});
  assert.strictEqual(splitMsg.splitPaymentMessage.splitId, 's1');
  assert.ok(wrappedVo.viewOnceMessage, 'default viewOnce send stays v1 wrapper');
  assert.strictEqual(typeof baileys.getButtonType, 'function', 'getButtonType missing');
  assert.strictEqual(baileys.getButtonType({ interactiveMessage: { nativeFlowMessage: { buttons: [{ name: 'quick_reply', buttonParamsJson: '{}' }] } } }), 'interactive');
  assert.strictEqual(baileys.getButtonType({ conversation: 'x' }), null);
  assert.strictEqual(baileys.buildInteractiveButtons([{ id: 'a', text: 'A' }])[0].name, 'quick_reply');
  assert.strictEqual(baileys.validateInteractiveButtons([{ name: 'cta_url', buttonParamsJson: { url: 'https://x' } }]).valid, false);
  const bizNode = baileys.getButtonArgs('cta_catalog')[0];
  assert.strictEqual(bizNode.content.find(c => c.tag === 'interactive').content[0].attrs.v, '2');
  assert.ok(bizNode.content.some(c => c.tag === 'quality_control'));
  assert.strictEqual(typeof baileys.IDAMRich, 'function', 'IDAMRich missing');
  assert.strictEqual(typeof baileys.normalizeAlbumItem, 'function', 'normalizeAlbumItem missing');
  assert.deepStrictEqual(baileys.normalizeAlbumItem({ type: 'video', data: { url: 'https://x/v' } }), { video: { url: 'https://x/v' } });
  assert.strictEqual(baileys.getNewsletterId('12345@newsletter'), '12345');
  assert.strictEqual(baileys.getNewsletterId('12345@s.whatsapp.net'), null);
  assert.strictEqual(typeof baileys.useInMemoryAuthState, 'function', 'useInMemoryAuthState missing');
  assert.strictEqual(typeof baileys.createSecurityGuards, 'function', 'createSecurityGuards missing');
  assert.strictEqual(typeof baileys.makeMcpServer, 'function', 'makeMcpServer missing');
  assert.strictEqual(typeof baileys.isUsernameKey, 'function', 'isUsernameKey missing');
  assert.strictEqual(baileys.isUsernameKey('1234'), true, 'isUsernameKey 4-digit failed');
  assert.strictEqual(baileys.isUsernameKey('ABC123'), true, 'isUsernameKey 6-char failed');
  assert.strictEqual(baileys.UsernameErrorCode.NOT_AVAILABLE, 40601, 'UsernameErrorCode missing');
  assert.strictEqual(typeof baileys.getGroupMetadataUsernames, 'function', 'getGroupMetadataUsernames missing');
  assert.strictEqual(typeof baileys.getMessageKeyUsernames, 'function', 'getMessageKeyUsernames missing');
  assert.strictEqual(typeof baileys.decryptMessageAddon, 'function', 'decryptMessageAddon missing');
  assert.strictEqual(typeof baileys.buildPollVoteMessage, 'function', 'buildPollVoteMessage missing');
  assert.strictEqual(typeof baileys.MessageSecretStore, 'function', 'MessageSecretStore missing');
  assert.strictEqual(typeof baileys.wrapSoundSticker, 'function', 'wrapSoundSticker missing');
  assert.strictEqual(typeof baileys.readAudioDuration, 'function', 'readAudioDuration missing');
  assert.strictEqual(typeof baileys.migrateAuthState, 'function', 'migrateAuthState missing');
assert(typeof baileys.patchInteractiveMessageForDevice === 'function', 'patchInteractiveMessageForDevice exported');
assert(typeof baileys.mergeLimitedTimeOfferParams === 'function', 'mergeLimitedTimeOfferParams exported');
assert(typeof baileys.normalizeStatusAudienceSetting === 'function', 'normalizeStatusAudienceSetting exported');
assert(typeof baileys.getStatusAudienceMetadata === 'function', 'getStatusAudienceMetadata exported');
  assert.strictEqual(typeof baileys.encryptScheduledMessage, 'function', 'encryptScheduledMessage missing');
  assert.strictEqual(typeof baileys.decryptConditionalRevealMessage, 'function', 'decryptConditionalRevealMessage missing');
  assert.strictEqual(typeof baileys.parseScheduledMessageMeta, 'function', 'parseScheduledMessageMeta missing');
  assert.strictEqual(baileys.SCHEDULED_MESSAGE_RETENTION_SECONDS, 2592000, 'retention constant missing');
  console.log('smoke-test: IDAM 2.0 checks OK');
})().catch(e => { console.error(e); process.exit(1); });
