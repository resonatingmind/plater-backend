import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev';
// For SaaS, access token typically lives shorter, but per user request we use simply "access tokens only for now".
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const VERIFY_EXPIRES_IN = '15m';
const RESET_EXPIRES_IN = '15m';

interface TokenPayload {
  userId: string;
  [key: string]: any;
}

export const generateToken = (payload: TokenPayload, expiresIn: string | number = JWT_EXPIRES_IN): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: expiresIn as jwt.SignOptions['expiresIn'] });
};

export const generateVerificationToken = (userId: string, extraData: object = {}): string => {
  return generateToken({ userId, ...extraData }, VERIFY_EXPIRES_IN);
};

export const generateResetToken = (userId: string): string => {
  return generateToken({ userId }, RESET_EXPIRES_IN);
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
};
