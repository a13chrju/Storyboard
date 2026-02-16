export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        opensans: ["'Open Sans'", "ui-sans-serif", "system-ui"],
        marker: ["'Caveat'", "cursive"],
      },
      maxWidth: {
        '8xl': '90rem',   // 1440px
      },
      keyframes: {
        'fade-in-out': {
          '0%, 100%': { opacity: 0, transform: 'translateY(10px)' },
          '10%, 90%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in-out': 'fade-in-out 2s ease-in-out forwards',
      },
      screens: {
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
    },
  },
  plugins: [],
};