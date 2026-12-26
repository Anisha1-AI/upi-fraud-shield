/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0F172A', // Very dark blue/black
          card: '#1E293B',
          glow: '#38BDF8', // Neon blue
          accent: '#8B5CF6', // Purple
        }
      }
    },
  },
  plugins: [],
}
