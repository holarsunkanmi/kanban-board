/** @type {import('next').NextConfig} */
const nextConfig = {
  // `STATIC_EXPORT=1 npm run build` writes a fully static site to /out (used for previews).
  // On Vercel the normal build is used.
  output: process.env.STATIC_EXPORT ? 'export' : undefined,
  assetPrefix: process.env.STATIC_EXPORT ? '/preview-assets' : undefined,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
