import type { NextConfig } from 'next';

const API_URL = process.env.VERICLAIM_API_URL ?? 'http://127.0.0.1:8000';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The browser talks to the engine through the same origin (photo upload), so the API needs no CORS.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
