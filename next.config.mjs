/** @type {import('next').NextConfig} */
const apiServerUrl = (
  process.env.API_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '').replace(/\/api$/, '') ||
  'http://localhost:8080'
).replace(/\/$/, '');

const shouldProxyApi =
  Boolean(process.env.API_SERVER_URL) ||
  (!process.env.VERCEL && process.env.NODE_ENV !== 'production');

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    return shouldProxyApi
      ? [{
          source: '/api/:path*',
          destination: `${apiServerUrl}/api/:path*`,
        }]
      : [];
  },
};

export default nextConfig;
