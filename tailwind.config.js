/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Poppins', 'system-ui', 'sans-serif'] },
      colors: { ink: '#08080A', surface: '#1D1D22', brand: '#B80C09' },
    },
  },
  plugins: [],
}
