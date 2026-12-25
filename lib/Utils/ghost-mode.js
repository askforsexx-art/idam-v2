"use strict";
 



























const GHOST_KEY = '__pasquaGhostMode';




function ghostState(sock) {
    return sock[GHOST_KEY] || null;
}





const enableGhostMode = (sock) => {
    if (!sock || typeof sock !== 'object') {
        throw new Error('enableGhostMode: a valid WASocket instance is required');
    }
    const existing = ghostState(sock);
    if (existing && existing.enabled) {
        return existing.handle;
    }

    
    const originalSendNode = sock.sendNode ? sock.sendNode.bind(sock) : null;
    const blockedTypes = new Set(['presence', 'chatstate']);

    if (originalSendNode) {
        sock.sendNode = (node) => {
            if (node && blockedTypes.has(node.tag) && ghostState(sock)?.enabled) {
                sock.logger?.debug?.({ tag: node.tag }, '[ghost-mode] blocked outbound presence stanza');
                return Promise.resolve(true);
            }
            return originalSendNode(node);
        };
    }

    
    const originalSendReceipt = sock.sendReceipt ? sock.sendReceipt.bind(sock) : null;
    if (originalSendReceipt) {
        sock.sendReceipt = async (...args) => {
            if (ghostState(sock)?.enabled) {
                sock.logger?.debug?.({ args }, '[ghost-mode] suppressed read/delivery receipt');
                return; 
            }
            return originalSendReceipt(...args);
        };
    }

    
    const suppressAvailable = () => {
        if (ghostState(sock)?.enabled) {
            try {
                sock.sendPresenceUpdate?.('unavailable');
            }
            catch {
                
            }
        }
    };

    const connListener = (update) => {
        if (update.isOnline === true && ghostState(sock)?.enabled) {
            sock.logger?.debug?.({}, '[ghost-mode] suppressed isOnline broadcast');
            
            try {
                sock.ev?.emit('connection.update', { isOnline: false });
            }
            catch {
                
            }
        }
    };
    sock.ev?.on('connection.update', connListener);

    const handle = {
        enabled: true,
         
        peek: () => {
            if (!ghostState(sock)?.enabled) return;
            ghostState(sock).enabled = false;
            try {
                sock.sendPresenceUpdate?.('available');
            }
            catch {
                
            }
            ghostState(sock).enabled = true;
            sock.logger?.debug?.({}, '[ghost-mode] peek sent');
        },
         
        off: () => disableGhostMode(sock)
    };

    sock[GHOST_KEY] = { enabled: true, handle, connListener, originalSendNode, originalSendReceipt };
    suppressAvailable();
    sock.logger?.info?.({}, '[ghost-mode] ENABLED — session is now invisible');
    return handle;
};




const disableGhostMode = (sock) => {
    const state = ghostState(sock);
    if (!state) return false;
    if (state.originalSendNode) {
        sock.sendNode = state.originalSendNode;
    }
    if (state.originalSendReceipt) {
        sock.sendReceipt = state.originalSendReceipt;
    }
    if (state.connListener) {
        sock.ev?.off('connection.update', state.connListener);
    }
    delete sock[GHOST_KEY];
    sock.logger?.info?.({}, '[ghost-mode] DISABLED — session visibility restored');
    return true;
};




const isGhostMode = (sock) => !!ghostState(sock)?.enabled;
exports.enableGhostMode = enableGhostMode;
exports.disableGhostMode = disableGhostMode;
exports.isGhostMode = isGhostMode;
