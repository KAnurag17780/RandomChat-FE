/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Spotify-inspired dark palette from DESIGN.md
        base: '#121212',
        surface: '#181818',
        elevated: '#1f1f1f',
        card: '#252525',
        'card-alt': '#272727',
        // Brand accent
        'spotify-green': '#1ed760',
        'spotify-green-dark': '#1db954',
        // Text
        'text-primary': '#ffffff',
        'text-secondary': '#b3b3b3',
        'text-muted': '#cbcbcb',
        // Semantic
        'negative-red': '#f3727f',
        'warning-orange': '#ffa42b',
        'info-blue': '#539df5',
        // Border
        'border-dark': '#4d4d4d',
        'border-light': '#7c7c7c',
      },
      fontFamily: {
        sans: [
          'Plus Jakarta Sans',
          'Inter',
          'CircularSp',
          'Helvetica Neue',
          'helvetica',
          'arial',
          'sans-serif',
        ],
        mono: [
          'Source Code Pro',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      borderRadius: {
        pill: '9999px',
        'pill-lg': '500px',
        circle: '50%',
      },
      boxShadow: {
        heavy: 'rgba(0,0,0,0.5) 0px 8px 24px',
        medium: 'rgba(0,0,0,0.3) 0px 8px 8px',
        'inset-border': 'rgb(18,18,18) 0px 1px 0px, rgb(124,124,124) 0px 0px 0px 1px inset',
        'green-glow': '0 0 20px rgba(30,215,96,0.3)',
      },
      animation: {
        'pulse-ring': 'pulseRing 2s cubic-bezier(0.455,0.03,0.515,0.955) infinite',
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'slide-in-up': 'slideInUp 0.3s ease-out',
        'bounce-dot': 'bounceDot 1.4s infinite ease-in-out',
      },
      keyframes: {
        pulseRing: {
          '0%': { transform: 'scale(0.33)' },
          '80%, 100%': { opacity: '0' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideInRight: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        slideInUp: {
          from: { transform: 'translateY(16px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        bounceDot: {
          '0%, 80%, 100%': { transform: 'scale(0)' },
          '40%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
