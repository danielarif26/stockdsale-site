import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.ts",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#10b981",
          dark: "#047857",
          light: "#a7f3d0",
        },
        ink: {
          DEFAULT: "#0c1210",
          soft: "#101816",
        },
        paper: "#f6f7f4",
        // Cinematic layer — matte black + deep graphite, one acid accent
        void: "#060908",
        graphite: {
          DEFAULT: "#0e1412",
          soft: "#131b18",
        },
        acid: {
          DEFAULT: "#a6ff2e",
          soft: "#c5ff70",
          dark: "#6fbf00",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: {
        "8xl": "88rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
