"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeLidSessionResolver = void 0;
const jid_utils_1 = require("../WABinary/jid-utils");

 
const makeLidSessionResolver = ({ keys, lidMapping, logger, toAddress, enabled = true }) => {
    const moving = new Map();

    const moveSession = (pnJid, lidJid) => {
        const from = toAddress(pnJid);
        const to = toAddress(lidJid);
        if (from === to) return Promise.resolve(false);
        const k = `${from}>${to}`;
        let p = moving.get(k);
        if (!p) {
            p = (async () => {
                const { [from]: fromSess } = await keys.get('session', [from]);
                if (!fromSess) return false;
                const { [to]: toSess } = await keys.get('session', [to]);
                if (toSess) return false; 

                await keys.set({ session: { [to]: fromSess, [from]: null } });
                logger.debug({ from, to }, 'session moved to LID address');
                return true;
            })().finally(() => moving.delete(k));
            moving.set(k, p);
        }
        return p;
    };

    const resolveAddressJid = async (jid) => {
        if (!enabled) return jid;
        try {
            const isPn = (0, jid_utils_1.isJidUser)(jid) || (0, jid_utils_1.isHostedPnUser)(jid);
            const isLid = (0, jid_utils_1.isLidUser)(jid) || (0, jid_utils_1.isHostedLidUser)(jid);
            if (!isPn && !isLid) return jid;
            let pnJid, lidJid;
            if (isPn) {
                pnJid = jid;
                lidJid = await lidMapping.getLIDForPN(jid, { localOnly: true });
            }
            else {
                lidJid = jid;
                pnJid = await lidMapping.getPNForLID(jid);
            }
            if (!pnJid || !lidJid) return jid;
            await moveSession(pnJid, lidJid);
            return lidJid;
        }
        catch (err) {
            logger.warn({ err, jid }, 'failed to determine LID session address, using the original JID');
            return jid;
        }
    };

    return { resolveAddressJid, moveSession };
};
exports.makeLidSessionResolver = makeLidSessionResolver;
