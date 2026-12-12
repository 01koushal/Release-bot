/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Schibsted Grotesk Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: {
        bg: '#08090D', side: '#0B0D12', card: '#101219', raised: '#151923',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        accent2: 'rgb(var(--accent2) / <alpha-value>)',
        ok: '#34D399', warn: '#FBBF24', bad: '#F87171',
      },
      boxShadow: { glow: '0 0 0 1px rgb(var(--accent) / .25), 0 8px 40px -12px rgb(var(--accent) / .45)' },
    },
  },
  plugins: [],
};
