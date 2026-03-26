/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060d1a',
          900: '#0B1426',
          800: '#0F1E3A',
          700: '#152848',
          600: '#1a3358',
          500: '#1e3d6a',
        },
        gold: {
          300: '#FFD97A',
          400: '#FFB800',
          500: '#F5A623',
          600: '#E09410',
          700: '#C47D00',
        },
        police: {
          blue: '#003087',
          gold: '#F5A623',
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.4s ease-out',
        slideUp: 'slideUp 0.5s ease-out',
        shimmer: 'shimmer 2s infinite linear',
        pulse2: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        'card': '0 4px 24px rgba(0,0,0,0.08)',
        'card-hover': '0 8px 32px rgba(0,0,0,0.14)',
        'gold': '0 4px 20px rgba(245,166,35,0.35)',
        'navy': '0 4px 20px rgba(11,20,38,0.4)',
      },
      backgroundImage: {
        'gradient-navy': 'linear-gradient(135deg, #0B1426 0%, #152848 100%)',
        'gradient-gold': 'linear-gradient(135deg, #FFB800 0%, #F5A623 50%, #E09410 100%)',
        'gradient-navy-blue': 'linear-gradient(135deg, #0B1426 0%, #1e3d6a 100%)',
      },
    },
  },
  plugins: [],
};
