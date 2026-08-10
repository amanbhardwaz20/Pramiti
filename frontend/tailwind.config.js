/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        crimson: {
          DEFAULT: "#9E0047",
          hover: "#800039",
        },
        rose: {
          accent: "#D82B6B",
        },
        blush: {
          light: "#FDE8E8",
        },
        cream: {
          soft: "#FFF5F5",
        },
        darkText: "#1F2937",
        mutedGray: "#6B7280",
        canvas: "#FFFFFF",
        card: "#FFF5F5",
        borderSlate: "#FDE8E8",
      },
    },
  },
  plugins: [],
};
