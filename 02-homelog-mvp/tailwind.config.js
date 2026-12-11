/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ucWhite: '#FFFFFF',
        ucSoft: '#F7F7F8',
        ucBorder: '#EBEBED',
        ucBlack: '#0F0F0F',
        ucIndigo: '#6E42E5',
        ucEmerald: '#16A34A',
        ucMint: '#ECFDF5',
        ucMintBorder: '#BBF7D0',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        none: 'none',
        sm: 'none',
        DEFAULT: 'none',
        md: 'none',
        lg: 'none',
      },
    },
  },
  plugins: [],
};
