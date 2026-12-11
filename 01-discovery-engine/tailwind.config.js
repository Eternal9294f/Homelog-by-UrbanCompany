/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        uchairline: 'var(--border-hairline)',
        jet: 'var(--ink-primary)',
        ucindigo: '#6E42E5',
        emeraldmatch: 'var(--emerald-text)',
        mutedink: 'var(--ink-muted)',
        alertcoral: 'var(--alert-coral)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '6px',
        sm: '4px',
        md: '6px',
        lg: '8px',
      },
      boxShadow: {
        none: 'none',
      },
    },
  },
  plugins: [],
};
