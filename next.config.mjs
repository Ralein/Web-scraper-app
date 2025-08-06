/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: ['placeholder.svg'],
    dangerouslyAllowSVG: true,
    unoptimized: true,
  },
  // PWA configuration would go here with next-pwa plugin
  // For now, we'll use the basic manifest.json approach
}

export default nextConfig
