import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        pathname: "/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    contentSecurityPolicy:
      "default-src 'self'; script-src 'none'; sandbox;",
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  async redirects() {
    return [
      { source: "/compare", destination: "/protocols", permanent: true },
      {
        source: "/compare/wireless-vs-zigbee",
        destination: "/protocols/zigbee",
        permanent: true,
      },
      {
        source: "/:locale(ar|en)/compare",
        destination: "/:locale/protocols",
        permanent: true,
      },
      {
        source: "/:locale(ar|en)/compare/wireless-vs-zigbee",
        destination: "/:locale/protocols/zigbee",
        permanent: true,
      },
      {
        source: "/:locale(ar|en)/product/shelly-plus-1pm",
        destination: "/:locale/product/avatto-wifi-relay-module",
        permanent: true,
      },
      {
        source: "/:locale(ar|en)/product/shelly-dimmer-2",
        destination: "/:locale/product/hazer-wifi-dimmer-module",
        permanent: true,
      },
      {
        source: "/:locale(ar|en)/product/xiaomi-smart-camera-c400",
        destination: "/:locale/product/dahua-indoor-wifi-camera-2k",
        permanent: true,
      },
      {
        source: "/:locale(ar|en)/product/zemismart-zigbee-curtain-motor",
        destination: "/:locale/product/cordless-zigbee-curtain-motor",
        permanent: true,
      },
      {
        source: "/:locale(ar|en)/product/zemismart-zigbee-downlight",
        destination: "/:locale/product/the-lux-zigbee-downlight-7w",
        permanent: true,
      },
      {
        source: "/:locale(ar|en)/product/zemismart-smart-lock",
        destination: "/:locale/product/hidvision-wifi-smart-lock",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
