import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#1d4ed8",
          dark: "#1e3a8a",
        },
        ink: "#0f172a",
        muted: "#64748b",
        line: "#e2e8f0",
        // road-class palette (mirrors the prototype)
        cls: {
          state: "#1d4ed8",
          local: "#0891b2",
          major: "#9333ea",
          structure: "#d97706",
          other: "#64748b",
        },
      },
      boxShadow: {
        soft: "0 8px 30px rgba(2,8,23,.18)",
      },
      borderRadius: {
        xl2: "1.125rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
