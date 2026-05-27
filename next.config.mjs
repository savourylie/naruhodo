import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export — emits a self-contained `out/` (HTML + _next assets + fonts +
  // the inlined words.json) that any static host serves with no backend (PRD §7).
  output: 'export',
  // Required by `output: 'export'`: the Image Optimization API needs a server, so
  // images are passed through unoptimized. (The app currently ships no <Image>.)
  images: { unoptimized: true },
  // Deploy target is the ROOT domain `naruhodo.munch.love`, so no basePath /
  // assetPrefix is needed — all asset URLs resolve from `/`. To host under a
  // subpath instead, set `basePath: '/sub'` (and `assetPrefix` if assets live
  // elsewhere); nothing else here needs to change.
  // basePath: '',
  // Pin the workspace root to this project so an unrelated lockfile elsewhere
  // on the machine can't cause Next to infer the wrong root.
  turbopack: { root: __dirname },
};

export default nextConfig;
