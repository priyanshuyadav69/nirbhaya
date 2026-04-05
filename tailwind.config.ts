import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        nirbhaya: {
          bg: "#F9FAFB",
          surface: "#FFFFFF",
          muted: "#6B7280",
          border: "#E5E7EB",
          purple: {
            deep: "#5B21B6",
            DEFAULT: "#7C3AED",
            soft: "#EDE9FE",
          },
          danger: "#DC2626",
          dangerSoft: "#FEE2E2",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(91, 33, 182, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)",
        float: "0 12px 40px rgba(17, 24, 39, 0.12)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.65" },
        },
        "countdown-ring": {
          from: { strokeDashoffset: "0" },
          to: { strokeDashoffset: "283" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.65s ease-out forwards",
        "fade-up-delay": "fade-up 0.65s ease-out 0.12s forwards",
        "fade-up-delay-2": "fade-up 0.65s ease-out 0.24s forwards",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
      },
      backgroundImage: {
        "gradient-primary":
          "linear-gradient(to right, #5b21b6, #7c3aed, #a855f7)",
      },
    },
  },
  plugins: [
    plugin(({ addComponents }) => {
      addComponents({
        ".glass-panel": {
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(8px)",
          boxShadow:
            "0 8px 32px rgba(91, 33, 182, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)",
          border: "1px solid rgba(196, 181, 253, 0.35)",
        },
      });
    }),
  ],
};
export default config;
