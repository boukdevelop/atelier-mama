/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Tokens alignés sur les variables CSS de src/index.css
      colors: {
        paper: { DEFAULT: "#F5EFE6", deep: "#EDE3D5", sand: "#DFD2C0" },
        ink: "#231F1B",
        terracotta: { DEFAULT: "#B4532A", deep: "#994320" },
        indigo: "#24324A",
        ochre: "#D9A441",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["DM Sans", "system-ui", "sans-serif"],
        hand: ["Caveat", "cursive"],
      },
      spacing: {
        section: "clamp(4rem, 9vw, 7rem)",
        gutter: "clamp(1.25rem, 4vw, 2rem)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.22, 1, 0.36, 1)",
        editorial: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      screens: {
        xs: "420px",
      },
    },
  },
  plugins: [],
};
