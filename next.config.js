/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { serverComponentsExternalPackages: ["better-sqlite3", "imap-simple"] },
};
module.exports = nextConfig;
