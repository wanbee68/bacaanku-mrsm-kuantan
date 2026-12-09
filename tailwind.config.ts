import type { Config } from 'tailwindcss';

/**
 * Token warna rasmi menepati docs/BACAANKU_UI_DESIGN_GUIDELINES.md Seksyen 2.1:
 * Emerald #087A55 | Deep Emerald #064B3B | Navy #102A43 | Gold #D6A63A | Turquoise #20B7A5
 * Background #F4F7F5 | Text primary #172B3A | Text secondary #657786 | Border #D8E1E8
 * Success #21865B | Warning #B7791F | Danger #C0392B
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        emeraldAcademic: {
          50: '#EDF7F3',
          100: '#D2EFE4',
          200: '#A5DFC9',
          500: '#20B7A5',
          600: '#087A55',
          700: '#076849',
          800: '#087A55',
          900: '#064B3B',
        },
        navyAcademic: {
          50: '#F4F7F5',
          100: '#E9EFF2',
          200: '#D8E1E8',
          600: '#657786',
          700: '#334E68',
          800: '#172B3A',
          900: '#102A43',
          950: '#0A1C2E',
        },
        goldAcademic: {
          50: '#FDF8EC',
          100: '#FAF0D1',
          200: '#F2DC9B',
          400: '#E2B854',
          500: '#D6A63A',
          600: '#B7791F',
          700: '#975A16',
        },
        turquoiseAcademic: {
          DEFAULT: '#20B7A5',
          light: '#E6F8F5',
        },
        statusSuccess: '#21865B',
        statusWarning: '#B7791F',
        statusDanger: '#C0392B',
        paper: {
          DEFAULT: '#FFFFFF',
          surface: '#F4F7F5',
          line: '#D8E1E8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        book: '0 10px 30px -10px rgba(16, 42, 67, 0.14), 0 4px 10px -4px rgba(8, 122, 85, 0.08)',
      },
    },
  },
  plugins: [],
} satisfies Config;
