import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        deva: {
          blue: "#2072B9",
          navy: "#153a68",
          hover: "#1b5f9b",
          light: "#f0f4f8",
          ice: "#e8f0f8",
          dark: "#161616",
          muted: "#525252",
          border: "#e0e0e0",
          bg: "#f8f9fa",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
