/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f5f8ff",
          100: "#eaf0ff",
          200: "#d8e1ff",
          300: "#b9c8ff",
          400: "#8aa4ff",
          500: "#5b80ff",
          600: "#335fff",
          700: "#1846ea",
          800: "#1436b7",
          900: "#112e94",
        },
      },
      boxShadow: {
        soft: "0 10px 25px -10px rgba(0,0,0,0.25)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
}
