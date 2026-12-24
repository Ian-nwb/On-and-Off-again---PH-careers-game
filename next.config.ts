import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Only used by `npm run dev` without a DATABASE_URL.
  serverExternalPackages: ['@electric-sql/pglite'],
  poweredByHeader: false,
  // Keeps `next dev` from writing an AGENTS.md into the project.
  agentRules: false,
};

export default nextConfig;
