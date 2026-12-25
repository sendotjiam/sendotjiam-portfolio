/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
  // Tiny Crew was called Dyland until December 2026.
  async redirects() {
    return [{ source: '/dyland', destination: '/tiny-crew', permanent: true }];
  },
  async rewrites() {
    return [
      {
        source: '/ios-agents-skill',
        destination: '/ios-agent-skills',
      },
      {
        source: '/ios-agent-skill',
        destination: '/ios-agent-skills',
      },
    ];
  },
};

export default nextConfig;
