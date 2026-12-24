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
      boxShadow: {
        euphoria:
          "0 8px 24px -6px rgba(123, 146, 201, 0.28), 0 4px 14px -4px rgba(167, 123, 202, 0.22)",
        "euphoria-lg":
          "0 14px 32px -8px rgba(123, 146, 201, 0.34), 0 6px 18px -6px rgba(167, 123, 202, 0.28)",
      },
    },
  },
  plugins: [require("tailwind-scrollbar")],
};
