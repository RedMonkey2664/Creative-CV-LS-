import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Parent directories contain their own lockfiles; pin the workspace root so
  // Turbopack doesn't infer one of those instead.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
