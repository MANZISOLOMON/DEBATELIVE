/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        "background": "#0b1326",
        "on-background": "#dae2fd",
        "surface": "#0b1326",
        "on-surface": "#dae2fd",
        "on-surface-variant": "#bbc9cd",
        "surface-container-lowest": "#060e20",
        "surface-container-low": "#131b2e",
        "surface-container": "#171f33",
        "surface-container-high": "#222a3d",
        "surface-container-highest": "#2d3449",
        "surface-bright": "#31394d",
        "surface-dim": "#0b1326",
        "primary": "#8aebff",
        "on-primary": "#00363e",
        "primary-container": "#22d3ee",
        "on-primary-container": "#005763",
        "primary-fixed": "#a2eeff",
        "primary-fixed-dim": "#2fd9f4",
        "secondary": "#c0c1ff",
        "on-secondary": "#1000a9",
        "secondary-container": "#3131c0",
        "on-secondary-container": "#b0b2ff",
        "tertiary": "#ffd6a3",
        "tertiary-container": "#ffb13b",
        "outline": "#859397",
        "outline-variant": "#3c494c",
        "error": "#ffb4ab",
        "error-container": "#93000a",
        "on-error-container": "#ffdad6"
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
        "display-lg": ["Inter", "sans-serif"],
        "label-caps": ["JetBrains Mono", "monospace"]
      },
      boxShadow: {
        cyan: "0 0 15px rgba(34, 211, 238, 0.2)",
        cyanGlow: "0 0 20px rgba(34, 211, 238, 0.4)",
        indigoGlow: "0 0 25px 0px rgba(192, 193, 255, 0.25)",
      }
    },
  },
  plugins: [],
};
