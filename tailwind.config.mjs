/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: '#c9a84c',
        site: {
          black: '#080808',
          white: '#f5f0e8',
          charcoal: '#1a1a1a',
          muted: '#7a7a6e',
        },
      },
    },
  },
  plugins: [],
};
