/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        base:    '#222222',
        sky:     '#E9F5FD',
        blue:    '#7ACBFF',
        sage:    '#718E6C',
        yellow:  '#F8E099',
        coral:   '#FF5F6C',
      },
      fontFamily: {
        arabic: ['Cairo', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
