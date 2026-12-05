/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#05070d',
          900: '#0a0e18',
          850: '#0d1220',
          800: '#111827',
          700: '#1a2234',
          600: '#252f45'
        },
        accent: {
          DEFAULT: '#6e8bff',
          soft: 'rgba(110, 139, 255, 0.12)',
          glow: 'rgba(110, 139, 255, 0.35)'
        },
        ok: '#34d399',
        warn: '#fbbf24',
        danger: '#fb7185'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Sora"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0, 0, 0, 0.37)',
        'glow': '0 0 24px rgba(110, 139, 255, 0.25)',
        'card': '0 1px 0 rgba(255,255,255,0.04) inset, 0 12px 40px rgba(0,0,0,0.35)'
      },
      backdropBlur: {
        xs: '4px'
      }
    }
  },
  plugins: []
};
