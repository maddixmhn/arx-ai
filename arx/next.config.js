/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // scripts/pack-bundle.sh packs .next/standalone for the ARX AI desktop app.
  output: 'standalone',
  // Trace from this folder, not from the ARX AI workspace around it.
  outputFileTracingRoot: __dirname,
  images: {
    domains: ['localhost', '127.0.0.1'],
    unoptimized: true,
  },
  // On the web (Vercel) the bare address shows the showcase page; ?app=1 or
  // ?module=... opens the app. The desktop bundle keeps the app at the root.
  async rewrites() {
    if (process.env.VERCEL !== '1') return [];
    return {
      beforeFiles: [
        {
          source: '/',
          missing: [
            { type: 'query', key: 'app' },
            { type: 'query', key: 'module' },
          ],
          destination: '/showcase/index.html',
        },
      ],
    };
  },
  // Search engines should discover the public showcase, not API responses or
  // the workspace that is explicitly selected by a query parameter.
  async headers() {
    const noIndex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
    return [
      { source: '/api/:path*', headers: noIndex },
      { source: '/', has: [{ type: 'query', key: 'app' }], headers: noIndex },
      { source: '/', has: [{ type: 'query', key: 'module' }], headers: noIndex },
    ];
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
