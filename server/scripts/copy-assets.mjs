// 编译后复制非 TS 静态资源到 dist/（tsc 只编译 .ts，不复制 .sql 等）
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const serverRoot = join(__dirname, '..');

const assets = ['src/db/schema.sql'];

for (const rel of assets) {
  const src = join(serverRoot, rel);
  const relInDist = rel.replace(/^src\//, ''); // tsconfig rootDir=src → dist 下无 src 前缀
  const dst = join(serverRoot, 'dist', relInDist);
  mkdirSync(dirname(dst), { recursive: true });
  copyFileSync(src, dst);
  console.log(`copied ${rel} -> dist/${relInDist}`);
}
