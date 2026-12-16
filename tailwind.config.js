/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        noir: {
          DEFAULT: "#08090B",
          surface: "#111216",
          elevated: "#16181E",
        },
        ivory: "#F3F0E9",
        gold: {
          DEFAULT: "#C6A46A",
          soft: "rgba(198, 164, 106, 0.16)",
          bright: "#DEC08A",
        },
        ash: "#92949A",
      },
      fontFamily: {
        serif: ["Cormorant Garamond", "Georgia", "serif"],
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"],
      },
      borderColor: {
        hairline: "rgba(255, 255, 255, 0.12)",
      },
    },
  },
  plugins: [],
};
