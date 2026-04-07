import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        heebo: ['Heebo', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0f2543',
          light: '#1a3a5c',
          mid: '#2d5a8e',
          pale: '#e8f0fa',
        },
        gold: {
          DEFAULT: '#c8921a',
          light: '#e8a820',
          pale: '#fdf3e0',
          dark: '#9c6f10',
        },
        brand: {
          orange: '#e85d04',
          'orange-light': '#f48c06',
        },
      },
      boxShadow: {
        card: '0 2px 16px rgba(15,37,67,0.09)',
        'card-hover': '0 8px 40px rgba(15,37,67,0.15)',
        nav: '0 2px 24px rgba(0,0,0,0.28)',
      },
      borderRadius: {
        xl: '16px',
        '2xl': '24px',
      },
    },
  },
  plugins: [],
}
export default config
