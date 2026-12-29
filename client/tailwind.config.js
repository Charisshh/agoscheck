/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        water: {
          50: "#effafa",
          100: "#d8f2f0",
          200: "#b6e5e1",
          500: "#168b88",
          600: "#0e7775",
          700: "#0e6262",
          800: "#155656",
          900: "#123b42",
        },
      },
      boxShadow: {
        soft: "0 12px 35px rgba(18, 59, 66, 0.07)",
      },
    },
  },
  plugins: [],
};
