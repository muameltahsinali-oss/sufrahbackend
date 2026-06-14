import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "backend/**",
      "public/**",
      "tools/**",
      "scripts/**",
      "lint-output.txt",
    ],
  },
  ...nextVitals,
  {
    rules: {
      // Menu templates and dashboards use dynamic API/CDN URLs; next/image remote config is deferred.
      "@next/next/no-img-element": "off",
    },
  },
];

export default config;

