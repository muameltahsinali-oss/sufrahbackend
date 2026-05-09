/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: false,
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./templates/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: "var(--brand-red)",
        ink: "var(--ink)",
        paper: "var(--paper)",
        sand: "var(--sand)",
        clay: "var(--clay)",
        sage: "var(--sage)",
        amber: "var(--amber-brand)",
        graphite: "var(--graphite)",
        ash: "var(--slate-brand)",
        silver: "var(--silver-brand)",
        mist: "var(--mist)",
      },
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-headline)", "var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        /* Guideline: tighter, more “editorial” corners than pill-heavy UI */
        lg: "0.5rem",
        xl: "0.5625rem",
        "2xl": "0.625rem",
        "3xl": "0.75rem",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(17, 19, 21, 0.06)",
        card: "0 12px 32px rgba(17, 19, 21, 0.08)",
      },
    },
  },
  plugins: [],
};

