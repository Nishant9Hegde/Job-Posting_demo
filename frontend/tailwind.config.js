/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#10232b',
        muted: '#4c616b',
        brand: {
          50: '#e6f6f4',
          100: '#c9ece7',
          500: '#007a70',
          600: '#00675f',
          700: '#00574f',
        },
        sand: {
          100: '#fff7e8',
          200: '#ffe8bd',
          400: '#f2b544',
        },
      },
      boxShadow: {
        panel: '0 20px 45px -24px rgba(16, 35, 43, 0.38)',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
