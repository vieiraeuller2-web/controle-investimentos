/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#0b1220',
        panel: '#101a2e',
        brand: '#18b6c9',
        profit: '#16a34a',
        loss: '#dc2626',
      },
      boxShadow: { card: '0 14px 35px -20px rgb(15 23 42 / 0.35)' },
    },
  },
  plugins: [],
}
