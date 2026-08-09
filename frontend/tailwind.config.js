/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#090D16",      // Main deep background
        card: "#111827",        // Sidebar, popovers, modals
        bubble: "#1E293B",      // Input areas, user bubbles, code blocks
        brand: {
          DEFAULT: "#6366F1",   // Indigo primary accent
          hover: "#4F46E5",
          soft: "#818CF8",
        },
        slateText: {
          primary: "#F8FAFC",   // Main text
          muted: "#CBD5E1",     // High contrast metadata (WCAG AAA)
          subtle: "#94A3B8",
        },
        emeraldStatus: "#10B981", // Status indicator dot
        borderSlate: "#334155",   // Containers and borders
      },
    },
  },
  plugins: [],
};
