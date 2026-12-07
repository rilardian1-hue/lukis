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
          DEFAULT: '#F7F1E6',
          surface: '#FCFAF4',
          elevated: '#EDE4D2',
          line: '#E3D8C4',
        },
        gold: {
          DEFAULT: '#B4472A',
          soft: '#CF6B4A',
          dim: '#8F3A20',
        },
        mist: {
          DEFAULT: '#1C1917',
          dim: '#5C5245',
          faint: '#8A7E6B',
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

