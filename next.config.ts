import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Prevent mapbox-gl from being bundled server-side — it calls localStorage on import
      config.resolve.alias = { ...config.resolve.alias, 'mapbox-gl': false }
    }
    return config
  },
  turbopack: {
    resolveAlias: {
      'mapbox-gl': {
        browser: 'mapbox-gl',
        default: './src/lib/mapbox-shim.ts'
      }
    }
  }
};

export default nextConfig;
