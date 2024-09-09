/** @type {import('tailwindcss').Config} */
const withMT = require("@material-tailwind/react/utils/withMT");
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  daisyui: {
    themes: false,
    themes: [],
  },
  theme: {
    extend: {},
  },
  plugins: [
    require('daisyui'),
  ],
  
}
