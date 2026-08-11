/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Google Sans",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      colors: {
        discord: {
          dark: "#202225",
          darker: "#2f3136",
          darkest: "#292b2f",
          channel: "#2e3338",
          hover: "#34373c",
          blurple: "#5865f2",
          "blurple-hover": "#4752c4",
          green: "#57f287",
          yellow: "#fee75c",
          red: "#ed4245",
          text: "#dcddde",
          "text-muted": "#72767d",
          "text-link": "#00aff4",
          input: "#40444b",
        },
        brand: {
          gray: "#1A1A1A",
        },
      },
      animation: {
        "bounce-slow": "bounce 1.4s infinite ease-in-out both",
      },
      transitionTimingFunction: {
        "apple": "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        "apple-spring": "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
      },
    },
  },
  plugins: [],
};
