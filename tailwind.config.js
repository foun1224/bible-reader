/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans TC"', '"TASA Orbiter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Noto Serif TC"', 'Georgia', 'serif'],
      },
      colors: {
        paper: {
          DEFAULT: '#FDFBF7',
          canvas: '#F7F4EE',
          surface: '#EFECE4',
        },
        stone: {
          50:  '#F7F4EE',
          100: '#EFECE4',
          200: '#E2DCD2',
          300: '#C9C0B3',
          400: '#59534C',
          500: '#262320',
          600: '#3D3833',
          700: '#262320',
          800: '#1D1B18',
        },
        sage: {
          DEFAULT: '#3D6147',
          hover: '#32523B',
          soft: '#E7EFE8',
          dark: '#82B68F',
          'dark-hover': '#96C7A2',
        },
        ochre: {
          DEFAULT: '#8C5A2B',
          soft: '#F4E8D8',
          dark: '#D6A16B',
        },
        celebration: {
          DEFAULT: '#8C5A2B',
          dark: '#D6A16B',
        },
        read: { DEFAULT: '#D8CEC0', dark: '#3B342B' },
      },
      boxShadow: {
        'editorial': '0 12px 32px -8px rgba(38, 35, 32, 0.12)',
        'editorial-dark': '0 16px 36px -8px rgba(0, 0, 0, 0.45)',
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '70%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        fadeInScale: { '0%': { opacity: '0', transform: 'scale(0.75)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        bounceOnce: { '0%': { transform: 'translateY(0)' }, '35%': { transform: 'translateY(-10px)' }, '60%': { transform: 'translateY(-5px)' }, '80%': { transform: 'translateY(-2px)' }, '100%': { transform: 'translateY(0)' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        streakPulse: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.55' } },
        popoverIn: {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(-4px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        sheetUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        verseFocus: {
          '0%': { backgroundColor: 'rgba(61, 97, 71, 0.18)' },
          '100%': { backgroundColor: 'transparent' },
        },
      },
      animation: {
        'pop-in': 'pop-in 0.4s ease-out forwards',
        'pulse': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        fadeInScale: 'fadeInScale 0.3s ease-out',
        bounceOnce: 'bounceOnce 0.55s ease-out',
        slideUp: 'slideUp 0.25s ease-out',
        streakPulse: 'streakPulse 2s ease-in-out infinite',
        popoverIn: 'popoverIn 0.16s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        sheetUp: 'sheetUp 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        verseFocus: 'verseFocus 1.8s ease-out forwards',
      },
    },
  },
  plugins: [],
}
