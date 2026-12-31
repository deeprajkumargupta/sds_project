/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4ff',
          100: '#e0e7ff',
          700: '#1e3a8a',
          800: '#172554',
          900: '#0f172a',
        },
      },
    },
  },
  plugins: [],
};
