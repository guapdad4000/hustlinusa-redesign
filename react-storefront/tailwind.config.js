export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 30px rgba(220, 38, 38, 0.35)',
      },
      backgroundImage: {
        felt: 'radial-gradient(circle at center, #064e3b 0%, #022c22 100%)',
      },
    },
  },
  plugins: [],
}
