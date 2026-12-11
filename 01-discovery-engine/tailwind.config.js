/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FFFFFF',
        surface: '#F7F7F8',
        uchairline: '#EBEBED',
        jet: '#0F0F0F',
        ucindigo: '#6E42E5',
        emeraldmatch: '#16A34A',
        mutedink: '#5A5A66',
        alertcoral: '#D9482B',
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
