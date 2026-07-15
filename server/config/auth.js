import dotenv from 'dotenv';

dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET || 'dms-secret-key';
export const JWT_EXPIRES_IN = '7d';
