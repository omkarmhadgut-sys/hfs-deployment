/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1B3A6B",
          light: "#2550A0",
          hover: "#152E56",
        },
        accent: { DEFAULT: "#D4952A", light: "#F5C870" },
        success: { DEFAULT: "#1A7F4B", bg: "#EBF7F1" },
        warning: { DEFAULT: "#B45309", bg: "#FEF3C7" },
        error: { DEFAULT: "#C0392B", bg: "#FEECEB" },
        info: { DEFAULT: "#1A5C9B", bg: "#EBF2FC" },
        canvas: "#F0F2F5",
        surface: { DEFAULT: "#FFFFFF", 2: "#F7F8FA" },
        border: { DEFAULT: "#DDE1E9", strong: "#B8BEC9" },
        sidebar: {
          bg: "#0F2347",
          text: "#C3CBD8",
          accent: "#D4952A",
        },
        text: {
          primary: "#111827",
          secondary: "#4B5563",
          muted: "#9CA3AF",
          inverse: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "monospace"],
      },
      fontSize: {
        "2xs": ["10px", { lineHeight: "1.3" }],
        xs: ["11px", { lineHeight: "1.4" }],
        sm: ["12px", { lineHeight: "1.4" }],
        base: ["13px", { lineHeight: "1.5" }],
        md: ["14px", { lineHeight: "1.4" }],
        xl: ["20px", { lineHeight: "1.3" }],
        kpi: ["28px", { lineHeight: "1" }],
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
        lg: "12px",
      },
      boxShadow: {
        sm: "0 1px 3px rgba(0,0,0,0.08)",
        md: "0 4px 12px rgba(0,0,0,0.10)",
        lg: "0 8px 24px rgba(0,0,0,0.12)",
      },
    },
  },
  plugins: [],
};
