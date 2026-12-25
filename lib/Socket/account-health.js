// Adapted from xbaileys (Elaina lineage, MIT) for IDAM-Baileys Batch J-13.
// Socket-level account health: combines the recorded account failure signal
// with the live reachout-timelock and new-chat message-cap probes into one
// status object (parsers live in lib/Utils/account-health.js), plus a
// checkAccountHealth() deep probe for a target number.
'use strict';

const {
  parseAccountFailure,
  parseReachoutTimelock,
  buildAccountStatus,
} = require('../Utils/account-health');

function attachAccountHealth(sock) {
  let lastAccountFailure = null;
  let lastReachoutTimeLock = null;
  let lastMessageCap = null;

  const getAccountStatus = async ({ refresh = true } = {}) => {
    if (refresh && !lastAccountFailure) {
      const results = await Promise.allSettled([
        typeof sock.fetchAccountReachoutTimelock === 'function' ? sock.fetchAccountReachoutTimelock() : Promise.reject(new Error('fetchAccountReachoutTimelock unavailable')),
        typeof sock.fetchNewChatMessageCap === 'function' ? sock.fetchNewChatMessageCap() : Promise.reject(new Error('fetchNewChatMessageCap unavailable')),
      ]);
      if (results[0].status === 'fulfilled') {
        lastReachoutTimeLock = results[0].value;
      }
      if (results[1].status === 'fulfilled') {
        lastMessageCap = results[1].value;
      }
    }
    return buildAccountStatus({
      failure: lastAccountFailure,
      reachoutTimeLock: lastReachoutTimeLock,
      capping: lastMessageCap,
    });
  };

  const getAccountFailure = () => lastAccountFailure;

  const clearAccountFailure = () => {
    lastAccountFailure = null;
  };

  const recordAccountFailure = (input) => {
    const parsed = parseAccountFailure(input);
    if (parsed)
      lastAccountFailure = parsed;
    return lastAccountFailure;
  };

  if (sock.ev && typeof sock.ev.on === 'function') {
    sock.ev.on('connection.update', (update) => {
      try {
        if (update?.reachoutTimeLock) {
          lastReachoutTimeLock = parseReachoutTimelock(update.reachoutTimeLock);
        }
        const err = update?.lastDisconnect?.error;
        if (err) {
          const parsed = parseAccountFailure(err);
          if (parsed)
            lastAccountFailure = parsed;
        }
      } catch {}
    });
  }

  const checkAccountHealth = async (jid, options = {}) => {
    const number = String(jid).split('@')[0].split(':')[0];
    const info = {
      jid,
      exists: false,
      isBusiness: false,
      verifiedName: null,
      about: null,
      hasProfilePhoto: false,
      self: null,
      accountStatus: null,
      notes: [],
    };
    const accountStatusPromise = typeof sock.getAccountStatus === 'function'
      ? sock.getAccountStatus(options).catch(() => null)
      : Promise.resolve(null);
    const applyAccountStatus = (accountStatus) => {
      if (!accountStatus) {
        return;
      }
      const cap = accountStatus.capping;
      info.accountStatus = accountStatus;
      info.self = {
        capped: accountStatus.capped,
        warned: accountStatus.warned,
        unlimited: cap?.unlimited ?? true,
        remaining: cap?.remaining ?? null,
        status: accountStatus.status,
        healthy: accountStatus.healthy,
        blocked: accountStatus.blocked,
        restricted: accountStatus.restricted,
        permanentBan: accountStatus.permanentBan,
        locked: accountStatus.locked,
        notAuthorized: accountStatus.notAuthorized,
        temporaryBan: accountStatus.temporaryBan,
        temporarySuspension: accountStatus.temporarySuspension,
        reachoutTimeLock: accountStatus.reachoutTimeLock,
        failure: accountStatus.failure,
        capping: cap,
      };
      info.notes.push(...(accountStatus.notes || []));
    };
    const [onWa] = await sock.onWhatsApp(number).catch(() => []);
    info.exists = !!onWa?.exists;
    if (onWa?.jid) {
      info.jid = onWa.jid;
    }
    const accountStatus = await accountStatusPromise;
    if (!info.exists) {
      if (accountStatus?.blocked) {
        applyAccountStatus(accountStatus);
      } else {
        info.notes.push('Number is not registered on WhatsApp');
      }
      return info;
    }
    const biz = typeof sock.getBusinessProfile === 'function'
      ? await sock.getBusinessProfile(info.jid).catch(() => null)
      : null;
    if (biz && Object.keys(biz).length) {
      info.isBusiness = true;
      info.verifiedName = biz.verifiedName || biz.business_name || biz.description || null;
    }
    const status = typeof sock.fetchStatus === 'function' ? await sock.fetchStatus(info.jid).catch(() => null) : null;
    const entry = Array.isArray(status) ? status[0] : status;
    info.about = entry?.status?.status ?? entry?.status ?? null;
    const pic = typeof sock.profilePictureUrl === 'function' ? await sock.profilePictureUrl(info.jid, 'image').catch(() => null) : null;
    info.hasProfilePhoto = !!pic;
    if (accountStatus) {
      applyAccountStatus(accountStatus);
    } else if (typeof sock.fetchNewChatMessageCap === 'function') {
      const cap = await sock.fetchNewChatMessageCap().catch(() => null);
      if (cap) {
        info.self = { capped: cap.capped, warned: cap.warned, unlimited: cap.unlimited, remaining: cap.remaining };
        if (cap.capped) {
          info.notes.push('This account is capped for new chats, slow down');
        } else if (cap.warned) {
          info.notes.push('This account has been warned about new chats');
        } else {
          info.notes.push('This account is healthy for new chats');
        }
      }
    }
    return info;
  };

  sock.getAccountStatus = getAccountStatus;
  sock.getAccountFailure = getAccountFailure;
  sock.clearAccountFailure = clearAccountFailure;
  sock.recordAccountFailure = recordAccountFailure;
  sock.checkAccountHealth = checkAccountHealth;
  return sock;
}

module.exports = attachAccountHealth;
module.exports.attachAccountHealth = attachAccountHealth;
