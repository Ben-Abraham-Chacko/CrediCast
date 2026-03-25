/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          DEFAULT: '#6366f1',
          light:   '#a5b4fc',
          dark:    '#4f46e5',
        },
        surface: {
          DEFAULT: '#0f0f23',
          raised:  '#15152e',
          overlay: '#1a1a38',
        },
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        'gradient-yes':   'linear-gradient(90deg, #10b981, #34d399)',
        'gradient-no':    'linear-gradient(90deg, #ef4444, #f87171)',
      },
      boxShadow: {
        'brand-glow': '0 0 30px rgba(99, 102, 241, 0.4)',
        'card':       '0 4px 24px rgba(0, 0, 0, 0.4)',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'float':     'float 3s ease-in-out infinite',
        'shimmer':   'shimmer 1.5s infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
