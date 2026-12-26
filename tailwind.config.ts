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
        dk: {
          white: "#FFFFFF",
          page: "#F5F6F8",
          input: "#F0F0F1",
          buybox: "#F7F7F8",
          border: "#E0E0E2",
          borderLight: "#F0F0F1",
          high: "#0C0C0C",
          main: "#23254E",
          body: "#3F4064",
          muted: "#81858B",
          hint: "#A1A3A8",
        },
        brand: {
          primary: "var(--brand-primary)",
          primaryDark: "var(--brand-primary-dark)",
          primarySoft: "var(--brand-primary-soft)",
          cocoa: "var(--brand-cocoa)",
          fresh: "var(--brand-fresh)",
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
