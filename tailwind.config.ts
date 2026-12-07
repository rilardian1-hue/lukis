import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#0E1524',
          surface: '#161F30',
          elevated: '#1E2A42',
          line: '#243149',
        },
        gold: {
          DEFAULT: '#D9A94E',
          soft: '#E8C77E',
          dim: '#8A6E38',
        },
        mist: {
          DEFAULT: '#E8EDF6',
          dim: '#94A2BA',
          faint: '#6B7A93',
        },
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(0,0,0,0.55)',
        lift: '0 20px 45px -18px rgba(0,0,0,0.65)',
        glow: '0 0 0 1px rgba(217,169,78,0.35)',
      },
      borderRadius: {
        xl2: '14px',
      },
    },
  },
  plugins: [],
};

export default config;

