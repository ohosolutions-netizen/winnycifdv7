/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10233f",
        mist: "#f3f7fb",
        tide: "#d7e7f5",
        coral: "#ff7a59",
        pine: "#1b5e4b",
      },
      boxShadow: {
        panel: "0 18px 40px rgba(16, 35, 63, 0.08)",
      },
    },
  },
  plugins: [],
};
