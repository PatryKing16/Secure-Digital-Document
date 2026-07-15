/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81'
        },
        ink: {
          900: '#0f1424',
          800: '#161c2e',
          700: '#1f2739'
        }
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 20, 36, 0.04), 0 8px 24px -12px rgba(15, 20, 36, 0.12)',
        card: '0 1px 3px rgba(15, 20, 36, 0.06), 0 1px 2px rgba(15, 20, 36, 0.04)'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif']
      }
    }
  },
  plugins: []
};
