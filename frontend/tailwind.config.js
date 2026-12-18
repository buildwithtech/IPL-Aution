/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070C16',
          900: '#0B1220',
          800: '#151F30',
          700: '#1D2B44',
        },
        accent: {
          purple: '#7957FF',
          purpleHover: '#6842FF',
          gold: '#F5B942',
          goldHover: '#E5A832',
        },
        semantic: {
          success: '#10B981',
          danger: '#EF4444',
        },
        muted: '#A0AEC0',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 25px rgba(121, 87, 255, 0.28)',
        gold: '0 0 25px rgba(245, 185, 66, 0.22)',
      },
      keyframes: {
        pulseBid: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.04)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        hammerStamp: {
          '0%': { opacity: '0', transform: 'scale(1.8) rotate(-12deg)' },
          '60%': { opacity: '1', transform: 'scale(0.95) rotate(-4deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-6deg)' },
        },
      },
      animation: {
        pulseBid: 'pulseBid 0.45s ease-in-out',
        slideUp: 'slideUp 0.35s ease-out',
        hammerStamp: 'hammerStamp 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
