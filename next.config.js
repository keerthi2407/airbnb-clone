const createNextIntlPlugin = require("next-intl/plugin");

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  swcMinify: true,
  poweredByHeader: false,
  compress: true,
  experimental: {
    appDir: true,
  },
  images: {
    unoptimized: true,
    domains: [
      "lh3.googleusercontent.com",
      "res.cloudinary.com",
      "images.unsplash.com",
      "thumb.wikimedia.org",
      "upload.wikimedia.org",
    ],
  },
};

module.exports = withNextIntl(nextConfig);
