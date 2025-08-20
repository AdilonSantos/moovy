module.exports = {
  content: [
    './public/**/*.html',
    './public/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1e293b',
        secondary: '#e11d48',
        accent: '#f59e42',
        'accent-dark': '#c2410c',
        brand: '#1e293b',
      },
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        brand: '0 4px 24px 0 rgba(225,29,72,0.10)',
      },
    },
  },
  plugins: [],
};
