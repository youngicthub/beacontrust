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
    const rewrites = shouldProxyApi
      ? [{
          source: '/api/:path*',
          destination: `${apiServerUrl}/api/:path*`,
        }]
      : [];

    // The client app uses React Router for routes such as /login and
    // /admin/login. Keep those routes working on refresh while leaving /api
    // available to the Vercel function in production.
    return [
      ...rewrites,
      {
        // Match client-side routes below the root only. The `+` prevents `/`
        // from rewriting to itself, which would create an infinite loop.
        source: '/:path((?!api(?:/|$)).+)',
        destination: '/',
      },
    ];
  },
};

export default nextConfig;
