'use strict';
// LegitimacySignalInjector — clean-room implementation of the mechanism
// documented by baileys-antiban v4.7 (MIT): human-text signals for
// outbound messages — occasional typos followed by a correction pause,
// mid-typing pauses on long messages, and randomized read gaps. Pure
// text/planning helpers; sending stays the caller's job.
const DEFAULT_CONFIG = {
    typoProbability: 0.12,
    typoCorrectMinMs: 500,
    typoCorrectMaxMs: 4000,
    readGapMinMs: 300000,
    readGapMaxMs: 3600000,
    midTypingPauseThresholdChars: 50,
    midTypingPauseMinMs: 800,
    midTypingPauseMaxMs: 2500,
};

function randBetween(rng, min, max) { return min + rng() * (max - min); }

function injectTypos(text, { rng = Math.random, probability = DEFAULT_CONFIG.typoProbability } = {}) {
    if (typeof text !== 'string' || text.length < 4 || rng() >= probability) return { text, typoApplied: false };
    const words = text.split(' ');
    const candidates = [];
    words.forEach((w, i) => { if (w.length >= 4 && /[a-zA-Z]/.test(w)) candidates.push(i); });
    if (!candidates.length) return { text, typoApplied: false };
    const wi = candidates[Math.floor(rng() * candidates.length)];
    const word = words[wi];
    const mode = Math.floor(rng() * 3);
    let typo;
    if (mode === 0) { // adjacent transposition
        const p = 1 + Math.floor(rng() * (word.length - 2));
        typo = word.slice(0, p) + word[p + 1] + word[p] + word.slice(p + 2);
    } else if (mode === 1) { // dropped letter
        const p = Math.floor(rng() * word.length);
        typo = word.slice(0, p) + word.slice(p + 1);
    } else { // doubled letter
        const p = Math.floor(rng() * word.length);
        typo = word.slice(0, p) + word[p] + word.slice(p);
    }
    if (typo === word) return { text, typoApplied: false };
    words[wi] = typo;
    return { text: words.join(' '), typoApplied: true, typoWord: typo, originalWord: word };
}

function planTypingPauses(text, config = {}, rng = Math.random) {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    if (typeof text !== 'string' || text.length <= cfg.midTypingPauseThresholdChars) return [];
    const pauses = [];
    const count = Math.max(1, Math.floor(text.length / 120));
    for (let i = 0; i < count; i++) {
        pauses.push({
            afterChar: Math.floor(randBetween(rng, cfg.midTypingPauseThresholdChars, text.length)),
            pauseMs: Math.round(randBetween(rng, cfg.midTypingPauseMinMs, cfg.midTypingPauseMaxMs)),
        });
    }
    return pauses.sort((a, b) => a.afterChar - b.afterChar);
}

function planReadGap(config = {}, rng = Math.random) {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    return Math.round(randBetween(rng, cfg.readGapMinMs, cfg.readGapMaxMs));
}

class LegitimacySignalInjector {
    constructor(config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.rng = config.rng || Math.random;
        this.stats = { planned: 0, typosPlanned: 0, pausesPlanned: 0 };
    }

    // Returns a plan: send `text` first, then optionally a correction
    // after correctionDelayMs; pauses describe mid-typing hesitations.
    plan(text) {
        this.stats.planned++;
        const { text: withTypo, typoApplied } = injectTypos(text, { rng: this.rng, probability: this.config.typoProbability });
        const pauses = planTypingPauses(text, this.config, this.rng);
        this.stats.pausesPlanned += pauses.length;
        if (typoApplied) this.stats.typosPlanned++;
        return {
            text: withTypo,
            originalText: text,
            typoApplied,
            correction: typoApplied ? { text, delayMs: Math.round(randBetween(this.rng, this.config.typoCorrectMinMs, this.config.typoCorrectMaxMs)) } : null,
            typingPauses: pauses,
            readGapMs: planReadGap(this.config, this.rng),
        };
    }

    getStats() { return { ...this.stats }; }
}

function createLegitimacySignalInjector(config) { return new LegitimacySignalInjector(config); }

module.exports = {
    LegitimacySignalInjector, createLegitimacySignalInjector,
    injectTypos, planTypingPauses, planReadGap, DEFAULT_LEGITIMACY_CONFIG: DEFAULT_CONFIG,
};
