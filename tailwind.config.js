/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#fff9f1',
          deep: '#fbefe2',
          warm: '#f6e3d2',
        },
        crimson: {
          deep: '#8e1b1b',
          DEFAULT: '#c62828',
          soft: '#f05252',
          mist: '#fbe3e0',
        },
        gold: {
          deep: '#a97c22',
          DEFAULT: '#c89b3c',
          light: '#e8c877',
          mist: '#f8edcf',
        },
        jade: {
          deep: '#0b5c56',
          DEFAULT: '#0f766e',
          light: '#35a89c',
        },
        ink: {
          DEFAULT: '#2a1a14',
          soft: '#6e5648',
          faint: '#9a8477',
        },
        card: '#ffffff',
      },
      fontFamily: {
        title: ['Lora', 'Georgia', 'serif'],
        body: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        soft: '0 10px 30px rgba(120,60,30,0.08)',
        card: '0 18px 44px rgba(120,60,30,0.10)',
        lift: '0 26px 60px rgba(120,60,30,0.16)',
      },
      animation: {
        floaty: 'floaty 7s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
}
