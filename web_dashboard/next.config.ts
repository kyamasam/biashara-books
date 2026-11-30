import type { NextConfig } from "next";

const getRemotePattern = (protocol: "http" | "https", hostname: string) => ({
  protocol,
  hostname,
  port: "",
  pathname: "/**",
});

const nextConfig: NextConfig = {
 output: "standalone",
 images: {
    remotePatterns: [
      ...(process.env.NODE_ENV === "development"
        ? [
            getRemotePattern("http", "localhost"),
            getRemotePattern("http", "127.0.0.1"),
          ]
        : []),
    ],
    minimumCacheTTL: 10,
  },
};

export default nextConfig;
