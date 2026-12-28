import { existsSync, readFileSync } from 'node:fs';

// The commit of the build, for /api/version: read from the clone, so it is right however the deploy was started.
const gitCommit = () => {
  try {
    const head = readFileSync('.git/HEAD', 'utf8').trim();
    const ref = head.match(/^ref: (.+)$/)?.[1];
    if (!ref) return head;
    if (existsSync(`.git/${ref}`)) return readFileSync(`.git/${ref}`, 'utf8').trim();
    const packed = readFileSync('.git/packed-refs', 'utf8').split('\n').find((line) => line.endsWith(` ${ref}`));
    return packed?.split(' ')[0] ?? 'unknown';
  } catch {
    return 'unknown';
  }
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  // the Dockerfile sets NEXT_OUTPUT=standalone to build a self-contained server
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  env: { GIT_COMMIT: gitCommit() },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.juki.pub',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'juki-judge.s3.us-east-2.amazonaws.com',
        pathname: '/public/user/image/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'all',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
