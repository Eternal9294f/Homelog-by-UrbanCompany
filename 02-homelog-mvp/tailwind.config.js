/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ucWhite: '#FFFFFF',
        ucGray: '#F5F5F7',
        ucBorder: '#E5E7EB',
        ucBlack: '#0F0F0F',
        ucIndigo: '#6E42E5',
        ucEmerald: '#16A34A',
        ucMint: '#ECFDF5',
        ucMintBorder: '#A7F3D0',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
