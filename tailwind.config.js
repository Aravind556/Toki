/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          base: '#fff9f2',
          secondary: '#fdeede',
        },
        tomato: {
          highlight: '#e85a42',
          primary: '#c03226',
          deep: '#8e2018',
        },
        calm: {
          green: '#d4f5e3',
          dark: '#a8e6cf',
        },
        ink: {
          primary: '#241510',
          muted: 'rgba(36,21,16,0.5)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [
    require("tailwindcss-animate")
  ],
}
