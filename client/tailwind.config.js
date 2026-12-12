/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        paper: '#F6F5F1',

        ink: {
          50: '#F3F4F6', 100: '#E7E9ED', 200: '#D5D9DF', 300: '#B7BDC7', 400: '#8B94A1',
          500: '#667080', 600: '#4A5361', 700: '#343C48', 800: '#222831', 900: '#14181F',
        },
        brand: {
          50: '#EDF4F3', 100: '#D3E5E2', 200: '#A9CCC7', 500: '#2F7F78',
          600: '#0F5C58', 700: '#0B4A47', 800: '#083836', 900: '#052827',
        },
        verdict: {
          true: '#1E6B47', 'true-tint': '#EAF4EE',
          false: '#A12D2D', 'false-tint': '#FAEDED',
          mixed: '#8A5A08', 'mixed-tint': '#FAF3E3',
          unknown: '#4D5766', 'unknown-tint': '#EFF1F4',
        },
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(6px)' }, '100%': { opacity: 1, transform: 'none' } },
      },
      animation: { fadeUp: 'fadeUp .3s ease-out both' },
    },
  },
  plugins: [],
};