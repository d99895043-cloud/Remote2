/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/frontend/**/*.{tsx,ts,jsx,js}",
    "./index.html"
  ],
  theme: {
    extend: {
      colors: {
        'neural-blue': '#00f0ff',
        'quantum-purple': '#9d4edd',
        'ghost-gray': '#1a1a2e',
        'swarm-gold': '#ffd700',
        'cyber-green': '#00ff88',
        'dark-matter': '#0f0f1a'
      },
      animation: {
        'neural-pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'quantum-spin': 'spin 3s linear infinite',
        'swarm-flow': 'flow 5s ease-in-out infinite'
      },
      keyframes: {
        flow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' }
        }
      }
    }
  },
  plugins: []
};
