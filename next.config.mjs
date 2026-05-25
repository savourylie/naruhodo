import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  // Pin the workspace root to this project so an unrelated lockfile elsewhere
  // on the machine can't cause Next to infer the wrong root.
  turbopack: { root: __dirname },
};

export default nextConfig;
