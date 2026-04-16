import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "backend/**",
      "public/**",
    ],
  },
  ...nextVitals,
];

export default config;

