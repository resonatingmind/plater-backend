"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generatePublicId = void 0;
const nanoid_1 = require("nanoid");
const alphabet = '23456789abcdefghjkmnpqrstuvwxyz'; // Removed ambiguous characters like 0, 1, l, o
const nanoid = (0, nanoid_1.customAlphabet)(alphabet, 8);
const generatePublicId = (length = 8) => {
    return nanoid(length);
};
exports.generatePublicId = generatePublicId;
