import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** server/ 根目录（src/config.ts 上两级） */
const serverRoot = path.resolve(__dirname, '..');

function resolveDbPath(raw: string | undefined): string {
  if (!raw) return path.join(serverRoot, 'data', 'wishlist.db');
  return path.isAbsolute(raw) ? raw : path.resolve(serverRoot, raw);
}

export const config = {
  port: Number(process.env.PORT) || 8123,
  jwtSecret: process.env.JWT_SECRET || 'wishlist-dev-secret-do-not-use-in-prod',
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN) || 604800,
  dbPath: resolveDbPath(process.env.DB_PATH),
  /** demo 静态目录（server/../demo） */
  demoDir: path.resolve(serverRoot, '..', 'demo'),
} as const;
