/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Bebas Neue', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['Roboto Mono', 'monospace'],
      },
      colors: {
        pitch: {
          dark: '#1A3C2E',
          DEFAULT: '#2D6A4F',
          light: '#D1E8DC',
        },
        gold: {
          DEFAULT: '#D4AF37',
          bright: '#F0C040',
          muted: '#F5E6A3',
        },
        test: { DEFAULT: '#1E3A8A', bg: '#DBEAFE' },
        odi: { DEFAULT: '#14532D', bg: '#DCFCE7' },
        t20i: { DEFAULT: '#581C87', bg: '#F3E8FF' },
        live: { DEFAULT: '#16A34A', bg: '#DCFCE7' },
        admin: { bg: '#0F1F17', surface: '#1A3C2E', text: '#A8C5B0' },
      },
      boxShadow: {
        card: '0 1px 3px rgba(17,27,21,0.08), 0 1px 2px rgba(17,27,21,0.06)',
        'card-hover': '0 4px 12px rgba(17,27,21,0.12), 0 2px 4px rgba(17,27,21,0.08)',
        modal: '0 20px 60px rgba(17,27,21,0.20)',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
      },
    },
  },
  plugins: [],
}
