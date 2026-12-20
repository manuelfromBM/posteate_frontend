// Origin of the Go API, taken from POSTEATE_API_URL (which may include a path
// such as /web/v1). Empty when the variable is missing or invalid.
const apiOrigin = (() => {
  try {
    return new URL(process.env.POSTEATE_API_URL ?? "").origin;
  } catch {
    return "";
  }
})();

module.exports = {
  reactStrictMode: true,
  // Auth calls run in the browser against the web app's own origin and are
  // proxied to the API. This keeps the HttpOnly refresh cookie first-party
  // (no cross-site cookies between the Vercel and Render domains).
  async rewrites() {
    if (!apiOrigin) return [];
    return [{ source: "/api/v1/auth/:path*", destination: `${apiOrigin}/api/v1/auth/:path*` }];
  },
  images: {
    // Mock placeholder photos. picsum.photos redirects to fastly.picsum.photos.
    // TODO: replace with the S3/R2 bucket domain once real uploads exist.
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos", pathname: "/seed/**" },
      { protocol: "https", hostname: "fastly.picsum.photos", pathname: "/id/**" },
    ],
  },
  // Allows the Next dev server (HMR socket, RSC payload, etc.) to be accessed
  // through a tunnel like ngrok, which uses a different Origin than localhost.
  allowedDevOrigins: ["*.ngrok-free.dev", "*.ngrok-free.app", "*.ngrok.io", "*.ngrok.app"],
  turbopack: {
    resolveAlias: {
      "react-native": "react-native-web",
    },
    resolveExtensions: [
      ".web.js",
      ".web.jsx",
      ".web.ts",
      ".web.tsx",
      ".js",
      ".jsx",
      ".ts",
      ".tsx",
      ".json",
    ],
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      // Transform all direct `react-native` imports to `react-native-web`
      "react-native$": "react-native-web",
    };
    config.resolve.extensions = [
      ".web.js",
      ".web.jsx",
      ".web.ts",
      ".web.tsx",
      ...config.resolve.extensions,
    ];
    return config;
  },
};
