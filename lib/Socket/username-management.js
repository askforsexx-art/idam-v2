// Ported from Toxic-Baileys (MIT) for IDAM-Baileys Batch J-13.
// Live MEX username-management calls (the UPGRADE_AUDIT.md deferred item):
// availability check (single/multi), set/delete, get own username,
// recommendations, username PIN, and USync username lookup. Query IDs are
// exposed as a mutable table so embedders can override them per
// WhatsApp Web client version via setUsernameQueryIds() or the
// `usernameQueryIds` attach option.
'use strict';

const { randomUUID } = require('crypto');
// NOTE: WAUSync/mex are accessed at call time via the module objects.
// This module can load while WAUSync is still partially initializing
// (circular chain: WAUSync -> WABinary -> Utils barrel -> multi-session
// -> Socket index -> this module), so top-level destructuring would
// permanently capture undefined.
const WAUSync = require('../WAUSync');
const mex = require('./mex');

const USERNAME_QUERY_IDS = {
  CHECK: '26124072630599518',
  CHECK_MULTI: '27134626522840286',
  SET: '27108705368767936',
  GET: '32618050064506055',
  GET_RECOMMENDATIONS: '26077456248616957',
  PIN_SET: '25529696019976770',
};

const setUsernameQueryIds = (ids) => {
  Object.assign(USERNAME_QUERY_IDS, ids || {});
  return USERNAME_QUERY_IDS;
};

const USERNAME_CHECK_RESULT = {
  SUCCESS: 'SUCCESS',
  INVALID: 'INVALID',
};

const USERNAME_SOURCE = {
  FB: 'FB',
  IG: 'IG',
  USER_INPUT: 'USER_INPUT',
  SUGGESTION: 'SUGGESTION',
};

function attachUsernameManagement(sock, options = {}) {
  const queryIds = { ...USERNAME_QUERY_IDS, ...(options.queryIds || {}) };
  const mexQuery = (variables, queryId, dataPath) =>
    mex.executeWMexQuery(variables, queryId, dataPath, sock.query, sock.generateMessageTag);

  const checkUsername = async (username, includeSuggestions = true, sessionId) => {
    const session_id = sessionId || randomUUID();
    const data = await mexQuery({
      username,
      include_suggestions: includeSuggestions,
      session_id,
      source: USERNAME_SOURCE.USER_INPUT,
    }, queryIds.CHECK, 'xwa2_username_check');
    if (data?.result === USERNAME_CHECK_RESULT.SUCCESS) {
      return { available: true, username, session_id };
    }
    return {
      available: false,
      username,
      session_id,
      suggestions: data?.suggestions ?? [],
      rejectionReasons: data?.rejection_reasons ?? [],
      suggestionsEligible: data?.suggestions_eligible ?? true,
    };
  };

  const setUsername = async (username, opts = {}) => {
    const { source = USERNAME_SOURCE.USER_INPUT, sessionId, pin } = opts;
    const session_id = sessionId || randomUUID();
    const variables = {
      username,
      reserved: true,
      source,
      session_id,
      ...(pin ? { pin } : {}),
    };
    return mexQuery(variables, queryIds.SET, 'xwa2_username_set');
  };

  const deleteUsername = async () => {
    return mexQuery({ username: null }, queryIds.SET, 'xwa2_username_delete');
  };

  const getMyUsername = async () => {
    const data = await mexQuery({}, queryIds.GET, 'xwa2_username_get');
    return data?.username ?? null;
  };

  const setUsernamePin = async (pin) => {
    const variables = pin != null ? { pin } : {};
    return mexQuery(variables, queryIds.PIN_SET, 'xwa2_username_pin_set');
  };

  const findUserByUsername = async (username, pin) => {
    const usyncQuery = new WAUSync.USyncQuery().withContactProtocol();
    const user = new WAUSync.USyncUser().withUsername(username);
    if (pin)
      user.withUsernameKey(pin);
    usyncQuery.withUser(user);
    const result = await sock.executeUSyncQuery(usyncQuery);
    if (!result?.list?.length)
      return null;
    const entry = result.list[0];
    return {
      jid: entry.id,
      contact: entry.contact ?? false,
    };
  };

  const fetchContactUsernames = async (...jids) => {
    const usyncQuery = new WAUSync.USyncQuery().withUsernameProtocol();
    for (const jid of jids) {
      usyncQuery.withUser(new WAUSync.USyncUser().withId(jid));
    }
    const result = await sock.executeUSyncQuery(usyncQuery);
    return result?.list ?? [];
  };

  const checkUsernameMulti = async (usernames) => {
    return mexQuery({ usernames }, queryIds.CHECK_MULTI, 'xwa2_username_check_multi');
  };

  const getUsernameRecommendations = async (source = null) => {
    const variables = {};
    if (source)
      variables.source = source;
    return mexQuery(variables, queryIds.GET_RECOMMENDATIONS, 'xwa2_username_get_recommendations');
  };

  sock.checkUsername = checkUsername;
  sock.checkUsernameMulti = checkUsernameMulti;
  // MEX management setUsername (with optional PIN) supersedes the older
  // USync-based chats.js setter of the same name.
  sock.setUsername = setUsername;
  sock.deleteUsername = deleteUsername;
  sock.getMyUsername = getMyUsername;
  sock.getUsernameRecommendations = getUsernameRecommendations;
  sock.setUsernamePin = setUsernamePin;
  sock.findUserByUsername = findUserByUsername;
  sock.fetchContactUsernames = fetchContactUsernames;
  return sock;
}

module.exports = attachUsernameManagement;
module.exports.attachUsernameManagement = attachUsernameManagement;
module.exports.USERNAME_QUERY_IDS = USERNAME_QUERY_IDS;
module.exports.setUsernameQueryIds = setUsernameQueryIds;
module.exports.USERNAME_CHECK_RESULT = USERNAME_CHECK_RESULT;
module.exports.USERNAME_SOURCE = USERNAME_SOURCE;
