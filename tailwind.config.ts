import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["VazirmatnFD", "Tahoma", "sans-serif"],
      },
      colors: {
        // Exact Google Stitch Gostaresh Plastic Design System Tokens
        "saffron-caramel": "#D97218",
        "on-saffron-caramel": "#311400",
        "saffron-tint": "#FFEDE4",
        "espresso-chocolate": "#3B1D0E",
        "on-espresso-chocolate": "#FFFFFF",
        "freshness-teal": "#0D9488",
        "on-freshness-teal": "#00201D",
        "teal-tint": "#E6F7F5",
        "club-violet": "#7C3AED",
        "on-club-violet": "#FFFFFF",
        "violet-tint": "#F7EDFF",
        "light-primary": "#954900",
        "light-on-primary": "#FFFFFF",
        "light-tertiary": "#006A61",
        "light-surface": "#FFFFFF",
        "light-surface-low": "#F7F7F8",
        "light-surface-container": "#F0F0F1",
        "light-on-surface": "#231A13",
        "light-on-surface-variant": "#51443D",
        "light-outline": "#83746B",
        "light-outline-variant": "#E0E0E2",

        // Digikala & Admin aliases
        dk: {
          white: "#FFFFFF",
          page: "#F7F7F8",
          bg: "#F7F7F8",
          surface: "#F0F0F1",
          input: "#F0F0F1",
          buybox: "#F0F0F1",
          border: "#E0E0E2",
          borderLight: "#ECECEE",
          high: "#231A13",
          main: "#231A13",
          body: "#51443D",
          muted: "#83746B",
          hint: "#A1A3A8",
        },
        brand: {
          primary: "var(--brand-primary)",
          primaryDark: "var(--brand-primary-dark)",
          primarySoft: "var(--brand-primary-soft)",
          cocoa: "var(--brand-cocoa)",
          espresso: "var(--brand-cocoa)",
          fresh: "var(--brand-fresh)",
          mint: "var(--brand-fresh)",
          freshSoft: "var(--brand-fresh-soft)",
          pro: "var(--brand-pro)",
          proSoft: "var(--brand-pro-soft)",
        },
      },
    },
  },
  plugins: [],
};

export default config;
