/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: 'rgb(var(--bg-default) / <alpha-value>)',
          secondary: 'rgb(var(--bg-secondary) / <alpha-value>)',
          tertiary: 'rgb(var(--bg-tertiary) / <alpha-value>)',
        },
        forest: {
          DEFAULT: 'rgb(var(--color-forest) / <alpha-value>)',
          light: 'rgb(var(--color-forest-light) / <alpha-value>)',
          dark: 'rgb(var(--color-forest-dark) / <alpha-value>)',
          soft: 'rgb(var(--color-forest-soft) / <alpha-value>)',
        },
        teal: {
          DEFAULT: 'rgb(var(--color-teal) / <alpha-value>)',
          light: '#31766E',
          soft: 'rgb(var(--color-teal-soft) / <alpha-value>)',
        },
        amber: {
          DEFAULT: 'rgb(var(--color-amber) / <alpha-value>)',
          light: '#DE753E',
          soft: 'rgb(var(--color-amber-soft) / <alpha-value>)',
        },
        charcoal: {
          DEFAULT: 'rgb(var(--color-charcoal) / <alpha-value>)',
          muted: 'rgb(var(--color-charcoal-muted) / <alpha-value>)',
          light: 'rgb(var(--color-charcoal-light) / <alpha-value>)',
          border: 'rgb(var(--color-charcoal-border) / <alpha-value>)',
        },
        aqi: {
          good: '#059669',
          moderate: '#D97706',
          sensitive: '#EA580C',
          unhealthy: '#DC2626',
          veryUnhealthy: '#7C3AED',
          hazardous: '#881337',
        }
      },
      fontFamily: {
        serif: ['Newsreader', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(20, 23, 22, 0.05), 0 1px 2px -1px rgba(20, 23, 22, 0.05)',
        'card': '0 4px 20px -2px rgba(20, 23, 22, 0.06), 0 2px 6px -1px rgba(20, 23, 22, 0.04)',
        'elevation': '0 12px 32px -4px rgba(20, 23, 22, 0.08), 0 4px 12px -2px rgba(20, 23, 22, 0.04)',
      },
    },
  },
  plugins: [],
}
