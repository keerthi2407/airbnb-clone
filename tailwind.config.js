/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pearl: "#F7F6F3",
        powder: "#DCE8F1",
        lilac: "#E6E0EE",
        silver: "#D9DCE5",
        "slate-muted": "#8D91A8",
      },
    },
  },
  plugins: [require("tailwind-scrollbar")],
};
