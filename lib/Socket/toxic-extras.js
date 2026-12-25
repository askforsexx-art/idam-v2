// Ported from Toxic-Baileys (MIT) for IDAM-Baileys Batch J-13.
// Socket extras that lived in Toxic's messages-recv/messages-send/groupStatus
// layers: article cards (externalAdReply shortcut), call termination stanza,
// group music status + group status deletion, and rich HTML (GenAI unified
// response) sending with the MESSAGE_EDIT rich-render relay. The bot-HTML
// builders below are extracted verbatim from Toxic's Utils/messages.js.
'use strict';

const crypto = require('crypto');
const { randomUUID } = require('crypto');
const { Boom } = require('@hapi/boom');
const { proto } = require('../../WAProto');
const Utils = require('../Utils');
const { waUploadToServer } = require('../Utils/messages-media');
const { getUrlInfo } = require('../Utils/link-preview');

// Require the defining files directly instead of destructuring the Utils
// barrel: this module can load while the barrel is still partially
// initializing (Utils barrel -> multi-session -> Socket index -> here),
// which would permanently capture undefined for not-yet-loaded entries.
const { generateWAMessageContent, generateWAMessageFromContent } = require('../Utils/messages');
const { generateMessageIDV2, encodeWAMessage } = require('../Utils/generics');

const normalizeTrustedSources = (value) => {
    if (!Array.isArray(value)) {
        return [];
    }
    return value.filter((source) => typeof source === 'string' && !!source.trim()).map(source => source.trim());
};

const buildRichHtmlSection = (html, trustedSources) => ({
    __typename: 'GenAIUnifiedResponseSection',
    view_model: {
        __typename: 'GenAISingleLayoutViewModel',
        primitive: {
            __typename: 'FOAHtmlPrimitiveDemoDONOTUSE',
            trusted_sources: normalizeTrustedSources(trustedSources),
            payload: String(html).trim()
        }
    }
});
const buildRichHtmlTabSection = (html, trustedSources, url) => ({
    __typename: 'GenAIUnifiedResponseSection',
    view_model: {
        __typename: 'GenAISingleLayoutViewModel',
        primitive: {
            __typename: 'GenAIaeacdsnwHtmlPrimitive',
            payload: String(html).trim(),
            url: url || '',
            trusted_sources: normalizeTrustedSources(trustedSources)
        }
    }
});
const buildRichHtmlScreen = (html, tabs, title, tabHeader, trustedSources, url) => {
    const validTabs = (Array.isArray(tabs) ? tabs : []).filter(tab => String(tab?.html ?? tab?.payload ?? '').trim());
    const tabItems = validTabs.length ? validTabs : [{ id: 'tab_0', tab_header: tabHeader, html }];
    const embeddedTabs = tabItems.map((tab, index) => {
        const tabHtml = String(tab?.html ?? tab?.payload ?? html ?? '').trim();
        return {
            id: tab?.id || `tab_${index}`,
            tab_header: tab?.tab_header || tab?.title || `HTML ${index + 1}`,
            sections: [buildRichHtmlTabSection(tabHtml, tab?.trustedSources || trustedSources, tab?.url || url)],
            step_entries: []
        };
    }).filter(tab => tab.sections[0].view_model.primitive.payload);
    return {
        title,
        embeddedScreen: {
            title,
            content: [{
                    __typename: 'FOAIDNixelButtonSheets',
                    tabs: embeddedTabs
                }]
        }
    };
};
const BOT_HTML_RENDERING_CONFIG = {
    bloksVersioningId: '0903aa5f7f47de66789d5f4c86d3bd6e05e4bc3ff85e454a9f907d5ed7fef97c',
    pixelDensity: 2.75
};
const generateBotHtmlResponse = (content, options = {}) => {
    const input = typeof content === 'object' && content !== null && !Array.isArray(content)
        ? { ...options, ...content }
        : { ...options, html: content };
    const htmlPayload = typeof input.html === 'string' ? input.html.trim() : '';
    const hasTabs = Array.isArray(input.tabs) && input.tabs.some(tab => String(tab?.html ?? tab?.payload ?? '').trim());
    if (!htmlPayload && !hasTabs) {
        throw new Boom('bot HTML responses require non-empty HTML content', { statusCode: 400 });
    }
    const responseId = input.responseId || randomUUID();
    const title = String(input.title || 'Preview');
    const rich = hasTabs || input.rich === true || input.richHtml === true;
    let payload;
    let submessages = [];
    if (rich) {
        const { embeddedScreen } = buildRichHtmlScreen(htmlPayload, input.tabs, title, input.tabHeader, input.trustedSources, input.url);
        payload = {
            __typename: 'GenAIUnifiedResponse',
            response_id: responseId,
            sections: [{
                    __typename: 'GenAIUnifiedResponseSection',
                    view_model: {
                        __typename: 'GenAISingleLayoutViewModel',
                        primitive: {
                            __typename: 'GenAIMarkdownTextUXPrimitive',
                            text: `> ${title}`
                        }
                    }
                }],
            embedded_screens: [embeddedScreen]
        };
        submessages = [{ messageType: 1, messageText: `> ${title}` }];
    }
    else {
        payload = {
            __typename: 'GenAIUnifiedResponse',
            response_id: responseId,
            sections: [buildRichHtmlSection(htmlPayload, input.trustedSources)]
        };
    }
    const existingBotMetadata = input.messageContextInfo?.botMetadata || {};
    return {
        messageContextInfo: {
            ...input.messageContextInfo,
            botMetadata: {
                pluginMetadata: {},
                ...existingBotMetadata,
                botRenderingConfigMetadata: input.botRenderingConfigMetadata || existingBotMetadata.botRenderingConfigMetadata || BOT_HTML_RENDERING_CONFIG
            }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    submessages,
                    messageType: 1,
                    unifiedResponse: {
                        data: Buffer.from(JSON.stringify(payload)).toString('base64')
                    }
                }
            }
        }
    };
};

async function sendGroupMusicStatus(jid, content, deps, options = {}) {
  const { relayMessage, waUploadToServer: upload, userJid, userLid, getUrlInfo: urlInfo } = deps;
  const { music, ...videoContent } = content;
  const inner = await generateWAMessageContent(videoContent, { ...options, upload, getUrlInfo: urlInfo });
  const video = inner.videoMessage;
  if (!video) {
    throw new Error('sendGroupMusicStatus requires a video');
  }
  video.annotations = [
    {
      embeddedContent: {
        embeddedMusic: {
          songId: music.songId,
          author: music.author,
          title: music.title,
          artistAttribution: '',
          isExplicit: false,
          musicSongStartTimeInMs: 0,
          derivedContentStartTimeInMs: 0,
          overlapDurationInMs: music.durationMs,
          artworkDirectPath: music.artworkDirectPath,
          artworkUrl: music.artworkUrl,
          artworkSha256: music.artworkSha256,
          artworkEncSha256: music.artworkEncSha256,
          artworkMediaKey: music.artworkMediaKey,
        },
      },
      embeddedAction: true,
    },
  ];
  const authorJid = userLid || userJid;
  const mediaKeyBytes = typeof video.mediaKey === 'string' ? Buffer.from(video.mediaKey, 'base64') : video.mediaKey;
  video.contextInfo = {
    ...(video.contextInfo || {}),
    mentionedJid: [],
    groupMentions: [],
    statusAttributions: [
      ...(authorJid ? [{ type: proto.StatusAttribution.Type.GROUP_STATUS, groupStatus: { authorJid } }] : []),
      {
        type: proto.StatusAttribution.Type.MUSIC,
        music: {
          authorName: music.author,
          songId: music.songId,
          title: music.title,
          author: music.author,
          artistAttribution: '',
          isExplicit: false,
        },
      },
    ],
    featureEligibilities: { canReceiveMultiReact: true },
    pairedMediaType: 0,
    statusSourceType: 1,
    isGroupStatus: true,
    mediaDomainInfo: { mediaKeyDomain: proto.MediaKeyDomain.MEDIA_KEY_DOMAIN_E2EE, e2EeMediaKey: mediaKeyBytes },
    posterStatusId: crypto.randomBytes(32).toString('base64'),
  };
  const messageSecret = crypto.randomBytes(32);
  const wrapped = generateWAMessageFromContent(jid, {
    messageContextInfo: { messageSecret },
    groupStatusMessageV2: {
      message: {
        ...inner,
        messageContextInfo: { messageSecret },
      },
    },
  }, { userJid });
  await relayMessage(jid, wrapped.message, { messageId: wrapped.key.id });
  return wrapped;
}

async function deleteGroupStatus(jid, key, deps) {
  const { sendNode, signalRepository, groupMetadata, userJid, userLid } = deps;
  const payload = {
    protocolMessage: {
      key: {
        remoteJid: jid,
        fromMe: key.fromMe ?? false,
        id: key.id,
        participant: key.participant,
      },
      type: proto.Message.ProtocolMessage.Type.REVOKE,
    },
    messageContextInfo: {},
  };
  const bytes = encodeWAMessage(payload);
  let addressingMode = 'lid';
  try {
    const meta = await groupMetadata(jid);
    addressingMode = meta?.addressingMode || 'lid';
  } catch {}
  const meId = addressingMode === 'lid' ? userLid || userJid : userJid;
  const { ciphertext } = await signalRepository.encryptGroupMessage({ group: jid, meId, data: bytes });
  await sendNode({
    tag: 'status',
    attrs: { to: jid, id: generateMessageIDV2(userJid), type: 'text' },
    content: [{ tag: 'enc', attrs: { v: '2', type: 'skmsg' }, content: ciphertext }],
  });
}

function attachToxicExtras(sock) {
  const userJid = () => sock.user?.id;
  const userLid = () => sock.user?.lid;

  sock.sendArticleCard = (jid, card) => sock.sendMessage(jid, {
    text: card.text ?? '',
    contextInfo: {
      externalAdReply: {
        title: card.title,
        body: card.body,
        mediaType: card.mediaType ?? proto.ContextInfo?.ExternalAdReplyInfo?.MediaType?.IMAGE,
        thumbnailUrl: card.thumbnailUrl,
        sourceUrl: card.url,
        containsAutoReply: card.containsAutoReply,
        renderLargerThumbnail: card.renderLargerThumbnail,
        showAdAttribution: card.showAdAttribution,
      },
    },
  });

  sock.terminateCall = async (callId, callFrom) => {
    await sock.query({
      tag: 'call',
      attrs: {
        from: sock.authState.creds.me.id,
        to: callFrom,
      },
      content: [
        {
          tag: 'terminate',
          attrs: {
            'call-id': callId,
            'call-creator': callFrom,
            reason: 'user-terminated',
            count: '0',
          },
          content: undefined,
        },
      ],
    });
  };

  sock.sendGroupMusicStatus = (jid, content, options = {}) => sendGroupMusicStatus(jid, content, {
    relayMessage: sock.relayMessage,
    waUploadToServer,
    userJid: userJid(),
    userLid: userLid(),
    getUrlInfo,
  }, options);

  sock.deleteGroupStatus = (jid, key) => deleteGroupStatus(jid, key, {
    sendNode: sock.sendNode,
    signalRepository: sock.signalRepository,
    groupMetadata: sock.groupMetadata,
    userJid: userJid(),
    userLid: userLid(),
  });

  const relayRichMessage = async (jid, fullMsg, options = {}) => {
    const relayOptions = {
      ...options,
      messageId: fullMsg.key.id,
      useCachedGroupMetadata: options.useCachedGroupMetadata,
      statusJidList: options.statusJidList,
      ...options.relayOptions,
    };
    await sock.relayMessage(jid, fullMsg.message, relayOptions);
    const richEnvelope = fullMsg.message?.botForwardedMessage?.message?.richResponseMessage;
    if (options.renderRichResponse !== false && richEnvelope) {
      const editContent = proto.Message.fromObject({
        botForwardedMessage: {
          message: {
            protocolMessage: {
              key: {
                remoteJid: jid,
                fromMe: true,
                id: fullMsg.key.id,
              },
              type: proto.Message.ProtocolMessage.Type.MESSAGE_EDIT,
              editedMessage: fullMsg.message,
            },
          },
        },
      });
      const editMessage = generateWAMessageFromContent(jid, editContent, {
        logger: sock.logger,
        userJid: sock.user?.id,
        messageId: generateMessageIDV2(sock.user?.id || jid),
      });
      await sock.relayMessage(jid, editMessage.message, {
        ...relayOptions,
        messageId: editMessage.key.id,
      });
    }
    return fullMsg;
  };

  sock.sendRichHtml = async (jid, content, options = {}) => {
    const richContent = typeof content === 'string' ? { html: content } : content;
    if (!richContent || typeof richContent !== 'object') {
      throw new Boom('sendRichHtml requires HTML content or tabs', { statusCode: 400 });
    }
    const generated = generateBotHtmlResponse({
      ...richContent,
      rich: true,
    }, options);
    const waMsg = generateWAMessageFromContent(jid, generated, options);
    return relayRichMessage(jid, waMsg, options);
  };
  sock.sendRichHtmlMessage = sock.sendRichHtml;

  return sock;
}

module.exports = attachToxicExtras;
module.exports.attachToxicExtras = attachToxicExtras;
module.exports.generateBotHtmlResponse = generateBotHtmlResponse;
module.exports.BOT_HTML_RENDERING_CONFIG = BOT_HTML_RENDERING_CONFIG;
module.exports.sendGroupMusicStatus = sendGroupMusicStatus;
module.exports.deleteGroupStatus = deleteGroupStatus;
