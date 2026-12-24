"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getImageProcessingLibrary = void 0;
const boom_1 = require("@hapi/boom");

const getImageProcessingLibrary = async () => {
    const [jimp, sharp] = await Promise.all([import('jimp').catch(() => {}), import('sharp').catch(() => {})]);
    if (sharp) {
        return { sharp };
    }
    if (jimp) {
        return { jimp };
    }
    throw new boom_1.Boom('No image processing library available');
};
exports.getImageProcessingLibrary = getImageProcessingLibrary;
