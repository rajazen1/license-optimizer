/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'] },
      colors: {
        zen: {
          50:  '#f0f4ff', 100: '#e0eaff', 200: '#c7d7fe', 300: '#a5b4fc',
          400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca',
          800: '#3730a3', 900: '#312e81', 950: '#1e1b4b',
        },
        navy:   { 50: '#f0f4ff', 100: '#dce6ff', 500: '#1a3a6b', 600: '#10296b', 700: '#0c1f52', 900: '#070f2e' },
        gold:   { 300: '#fcd96a', 400: '#f5c842', 500: '#d4a017', 600: '#b8870b' },
        status: { critical: '#e11d48', warning: '#d97706', healthy: '#059669', info: '#2563eb' },
      },
      boxShadow: {
        'card':       '0 1px 3px 0 rgba(0,0,0,.06), 0 1px 2px -1px rgba(0,0,0,.06)',
        'card-hover': '0 8px 24px -4px rgba(79,70,229,.18), 0 2px 8px -2px rgba(0,0,0,.08)',
        'sidebar':    '1px 0 0 #e5e7eb',
        'header':     '0 1px 0 #e5e7eb',
        'glow-zen':   '0 0 16px 2px rgba(99,102,241,.35)',
      },
      backgroundImage: {
        'gradient-zen':      'linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #4338ca 100%)',
        'gradient-zen-soft': 'linear-gradient(135deg, #f0f4ff 0%, #e0eaff 100%)',
        'gradient-zen-dark': 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
      },
      animation: {
        'fade-in':  'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'pulse-dot':'pulseDot 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:   { from: { opacity: 0, transform: 'translateY(10px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        pulseDot:  { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
      },
    },
  },
  plugins: [],
}
