/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bankAccent: '#2d3a7f',
        bankMain: '#2c3854',
      }
    },
  },
  plugins: [],
}