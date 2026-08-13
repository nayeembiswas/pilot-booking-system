/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0E2438",   // primary dark - sidebar, headers
          light: "#163A56",     // secondary dark - hover states
          soft: "#5C6B76",      // muted text
        },
        beacon: {
          DEFAULT: "#0EA8A0",   // primary accent - "clear/go" signal
          dark: "#0B8880",
          light: "#E3F5F3",
        },
        brass: {
          DEFAULT: "#C98A3B",   // caution/pending signal
          light: "#FBF0DF",
        },
        distress: {
          DEFAULT: "#C6493F",   // stop/rejected signal
          light: "#FBEAE8",
        },
        paper: "#F3F5F4",       // page canvas
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(14,36,56,0.06), 0 1px 1px rgba(14,36,56,0.04)",
      },
    },
  },
  plugins: [],
};
