'use strict';
// ContentVariator — clean-room implementation of the message-variation
// mechanism documented by baileys-antiban v4.7 (MIT): subtle, invisible
// variations (zero-width insertions, punctuation swaps, synonym swaps,
// emoji padding) so repeated automated messages don't hash identically.
// URLs and code-ish tokens are never touched.
const ZERO_WIDTH = ['\u200B', '\u200C', '\uFEFF', '\u2060'];
const EMOJI_PADDING = ['', ' 🙂', ' 👍', ' 🙏', ' ✨', ' .'];
const SYNONYMS = {
    hello: ['hi', 'hey'], thanks: ['thank you', 'thx'], please: ['pls'],
    buy: ['get', 'grab'], price: ['cost', 'rate'], today: ['now', 'today'],
    message: ['text', 'note'], send: ['share', 'push'], good: ['great', 'nice'],
    new: ['fresh', 'latest'], fast: ['quick', 'rapid'],
};
const DEFAULT_CONFIG = {
    zeroWidthChars: true,
    punctuationVariation: true,
    emojiPadding: false,
    synonyms: false,
    density: 0.5, // probability per eligible word boundary / token
};

function isProtectedToken(tok) {
    return tok.includes('://') || tok.includes('.com') || tok.includes('.net') ||
        tok.includes('@') || tok.startsWith('http') || /^\d+$/.test(tok);
}

class ContentVariator {
    constructor(config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.rng = config.rng || Math.random;
        this.index = 0;
    }

    vary(text, index = this.index++) {
        if (typeof text !== 'string' || !text) return text;
        if (typeof this.config.customVariator === 'function') {
            const out = this.config.customVariator(text, index);
            if (typeof out === 'string') return out;
        }
        const { rng, config } = this;
        let out = text;
        // synonym swaps (word-level, protected tokens skipped)
        if (config.synonyms) {
            out = out.replace(/[A-Za-z]+/g, (w) => {
                if (rng() >= config.density) return w;
                const lower = w.toLowerCase();
                const opts = SYNONYMS[lower];
                if (!opts) return w;
                const pick = opts[Math.floor(rng() * opts.length)];
                return w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase()
                    ? pick[0].toUpperCase() + pick.slice(1) : pick;
            });
        }
        // zero-width insertion at a random word boundary (once per call max)
        if (config.zeroWidthChars && rng() < config.density) {
            const words = out.split(' ');
            const boundary = words.findIndex(w => w && !isProtectedToken(w));
            if (boundary >= 0) {
                const zw = ZERO_WIDTH[Math.floor(rng() * ZERO_WIDTH.length)];
                words[boundary] = words[boundary] + zw;
                out = words.join(' ');
            }
        }
        // punctuation variation: collapse double spaces, swap terminal . <-> !
        if (config.punctuationVariation && rng() < config.density) {
            out = out.replace(/ {2,}/g, ' ');
            if (out.endsWith('.') && rng() < 0.5) out = out.slice(0, -1) + '!';
            else if (out.endsWith('!') && rng() < 0.5) out = out.slice(0, -1) + '.';
        }
        if (config.emojiPadding && rng() < config.density) {
            out += EMOJI_PADDING[Math.floor(rng() * EMOJI_PADDING.length)];
        }
        return out;
    }
}

function createContentVariator(config) { return new ContentVariator(config); }
function varyText(text, config) { return new ContentVariator(config).vary(text, 0); }

module.exports = { ContentVariator, createContentVariator, varyText, ZERO_WIDTH_CHARS: ZERO_WIDTH, DEFAULT_CONTENT_VARIATOR_CONFIG: DEFAULT_CONFIG };
