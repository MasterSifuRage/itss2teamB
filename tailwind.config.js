/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        hust: {
          red: '#C8102E',
          deep: '#8E1224',
          ink: '#1C1214',
          gold: '#F5C518',
          goldink: '#3F2E00',
          paper: '#FFF6F3',
          mist: '#F8E8E4',
          line: '#E7D0CB',
          mute: '#5C3336',
        },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', '"Noto Sans JP"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        pop: '0 18px 50px rgba(80, 10, 20, 0.18)',
      },
    },
  },
  plugins: [],
};
