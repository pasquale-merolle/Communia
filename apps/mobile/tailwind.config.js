/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      screens: {
        lg: '1024px',
      },
      colors: {
        linen: '#F4EFE2',
        paper: '#FFFEF6',
        forest: '#1F6B32',
        bark: '#8B4513',
        olive: '#6B8E23',
        sky: '#87CEEB',
        goldenrod: '#DAA520',
        leafInk: '#12351F',
        leafText: '#2A4A32',
        mist: '#E4DDD0',
        leafWash: '#E6F0E4',
        cardEarth: '#F3E6D8',
        note: '#F6E7B8',
        sidebar: '#F7F1E4',
        skyWash: 'rgba(135, 206, 235, 0.45)',
      },
      fontFamily: {
        display: ['Georgia', '"Times New Roman"', 'serif'],
        sans: ['system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
