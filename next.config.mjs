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
  async headers() {
    const contentSecurityPolicy = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://res.cloudinary.com https://firebasestorage.googleapis.com https://*.googleusercontent.com",
      "font-src 'self' data:",
      "connect-src 'self' https://*.googleapis.com https://*.google.com https://*.firebaseio.com wss://*.firebaseio.com https://api.cloudinary.com https://*.cloudinary.com https://wa.me",
      "media-src 'self' blob:",
      "worker-src 'self' blob:",
      "frame-src 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "upgrade-insecure-requests",
    ].join("; ");

    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        source: "/dashboard/:path*",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
      {
        source: "/api/admin/:path*",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
    ];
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
