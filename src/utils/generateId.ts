import { customAlphabet } from 'nanoid';

const alphabet = '23456789abcdefghjkmnpqrstuvwxyz'; // Removed ambiguous characters like 0, 1, l, o
const nanoid = customAlphabet(alphabet, 8);

export const generatePublicId = (length: number = 8): string => {
  return nanoid(length);
};
