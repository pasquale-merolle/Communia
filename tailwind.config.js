/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        linen: '#F5F5DC',
        forest: '#228B22',
        bark: '#8B4513',
        sky: '#87CEEB',
        olive: '#6B8E23',
        goldenrod: '#DAA520',
        leafInk: '#14532D',
        leafText: '#166534',
        card: 'rgba(34, 139, 34, 0.1)',
        cardEarth: 'rgba(139, 69, 19, 0.1)',
        skyWash: 'rgba(135, 206, 235, 0.45)',
        leafWash: 'rgba(34, 139, 34, 0.14)',
        note: 'rgba(218, 165, 32, 0.28)',
      },
      fontFamily: {
        display: ['Georgia', '"Times New Roman"', 'serif'],
        sans: ['system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
