/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        alabaster: '#F6F4EF',
        limestone: '#EAE5DC',
        ivory: '#FCFBF9',
        slateink: '#182026',
        glacier: '#1B4D3E',
        terracotta: '#C85A32',
        hairline: '#D6CFC2',
      },
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '4px',
        sm: '4px',
        md: '4px',
        lg: '4px',
      },
      boxShadow: {
        none: 'none',
      },
    },
  },
  plugins: [],
};
