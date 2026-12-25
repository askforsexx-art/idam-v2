'use strict';
const { UsernameMappingStore } = require('../Utils/username-map');

function attachUsernameMapping(sock) {
  if (!sock.signalRepository?.usernameMapping && sock.authState?.keys) {
    try {
      const store = new UsernameMappingStore(sock.authState.keys, sock.logger);
      Object.defineProperty(sock.signalRepository, 'usernameMapping', { value: store, configurable: true });
    } catch (e) {
      sock.logger?.warn?.({ err: e?.message }, 'username-mapping store init failed');
    }
  }
  const repo = sock.signalRepository;
  if (repo?.usernameMapping) {
    sock.getJidForUsername ??= (username) => repo.usernameMapping.getJidForUsername(username);
    sock.getUsernameForJid ??= (jid) => repo.usernameMapping.getUsernameForJid(jid);
    sock.storeUsernameMappings ??= (pairs) => repo.usernameMapping.storeUsernameMappings(pairs);
    sock.removeUsernameMapping ??= (jid) => repo.usernameMapping.removeUsernameMapping(jid);
  }
  return sock;
}

module.exports = attachUsernameMapping;
module.exports.attachUsernameMapping = attachUsernameMapping;
