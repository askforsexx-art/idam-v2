"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.printWaVersionNotice = exports.printBanner = void 0;
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const RESET = '\x1b[0m';
const hasColor = !process.env.NO_COLOR && process.stdout.isTTY !== false;
const paint = (text, code) => hasColor ? `\x1b[38;5;${code}m${text}${RESET}` : text;
const gradientLine = (text, from = 105) => [...text].map((ch, i) => paint(ch, from + i * 6)).join('');
let bannerPrinted = false;
let versionNoticePrinted = false;
const pkgVersion = () => {
    try {
        return require('../../package.json').version || '';
    }
    catch {
        return '';
    }
};
const printBanner = () => {
    if (bannerPrinted || process.env.IDAM_BAILEYS_NO_BANNER) {
        return;
    }
    bannerPrinted = true;
    const version = pkgVersion();
    const title = '@ask123/idam-baileys';
    const subtitle = 'evil upgrade';
    const items = ['◆ modo evil · supercharged', '◆ botones nativos · listas · flows', '◆ consola limpia · cero ruido libsignal', '◆ versión WA Web en vivo · siempre actualizada'];
    const width = Math.max(title.length + 4, subtitle.length + 4, ...items.map(i => i.length + 4), version.length + 5);
    const line = '─'.repeat(width - 2);
    const edge = (ch) => paint(ch, 105);
    const pad = (text, len) => text + ' '.repeat(Math.max(0, width - 2 - len));
    const out = [
        '',
        `${edge('╭')}${gradientLine(line)}${edge('╮')}`,
        `${edge('│')}${' '.repeat(width - 2)}${edge('│')}`,
        `${edge('│')}${pad(`${BOLD}${gradientLine(title)}`, title.length)}${edge('│')}`,
        `${edge('│')}${pad(gradientLine(subtitle, 3), subtitle.length)}${edge('│')}`,
        `${edge('│')}${' '.repeat(width - 2)}${edge('│')}`,
        ...items.map(item => `${edge('│')}${pad(paint(item, 250), [...item].length)}${edge('│')}`),
        `${edge('│')}${' '.repeat(width - 2)}${edge('│')}`,
        `${edge('│')}${pad(`${DIM}v${version}${RESET}`, version.length + 1)}${edge('│')}`,
        `${edge('╰')}${gradientLine(line, 3)}${edge('╯')}`,
        ''
    ];
    console.log(out.join('\n'));
};
exports.printBanner = printBanner;
const printWaVersionNotice = ({ version, source }) => {
    if (versionNoticePrinted || process.env.IDAM_BAILEYS_NO_BANNER) {
        return;
    }
    versionNoticePrinted = true;
    const v = `v${version.join('.')}`;
    if (source === 'bundled') {
        console.log(`${paint('⚠', 214)} ${paint(`No se pudo consultar la versión de WA Web: se usa la incluida (${v}).`, 214)}\n  ${paint('Si WhatsApp ya publicó una más nueva, la vinculación fallará ("código incorrecto").', 250)}\n`);
        return;
    }
    const label = source === 'live' ? 'en vivo' : 'fijada';
    console.log(`${paint('◆', 105)} ${paint(`WA Web ${v} (${label})`, 250)}\n`);
};
exports.printWaVersionNotice = printWaVersionNotice;
