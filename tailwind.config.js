/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#F7F4EE',
          200: '#EFEAE1',
          300: '#E2DACB',
        },
        sage: {
          50: '#F2FAF7',
          100: '#E6F9F2',
          200: '#C3F0E0',
          300: '#94E2C7',
          400: '#56CC9E',
          500: '#3EB489',
          600: '#2E936D',
          700: '#247457',
        },
        lavender: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
        peach: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
        },
        mint: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        rounded: ['Outfit', 'Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        'soft-3d': '0 8px 0 0 rgba(46, 147, 109, 0.2), 0 15px 25px -5px rgba(62, 180, 137, 0.15)',
        'soft-3d-active': '0 2px 0 0 rgba(46, 147, 109, 0.3)',
        'lavender-3d': '0 8px 0 0 rgba(124, 58, 237, 0.2), 0 15px 25px -5px rgba(139, 92, 246, 0.15)',
        'card-soothing': '0 20px 40px -15px rgba(0, 0, 0, 0.05), 0 0 15px 0 rgba(62, 180, 137, 0.05)',
        'floating': '0 20px 30px -10px rgba(0, 0, 0, 0.08), 0 8px 12px -6px rgba(0, 0, 0, 0.04)',
      },
      animation: {
        'bounce-gentle': 'bounceGentle 3s infinite ease-in-out',
        'pulse-subtle': 'pulseSubtle 2s infinite ease-in-out',
        'float': 'float 4s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s infinite linear',
        'wave': 'wave 1.5s infinite ease-in-out',
      },
      keyframes: {
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(-4%)' },
          '50%': { transform: 'translateY(0)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.75' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(2deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.4)' },
          '50%': { transform: 'scaleY(1.0)' },
        }
      }
    },
  },
  plugins: [],
};
