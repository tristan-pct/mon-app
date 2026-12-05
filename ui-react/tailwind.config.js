/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: '#09090B',
        surface: '#121215',
        surface2: '#18181B',
        line: 'rgba(255, 255, 255, 0.08)',
        accent: '#6366F1',
        accentSoft: 'rgba(99, 102, 241, 0.12)',
        txt: '#FFFFFF',
        txt2: '#A1A1AA',
        txt3: '#71717A'
      },
      fontFamily: {
        sans: ['Inter', 'Geist', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      }
    }
  },
  plugins: []
};
