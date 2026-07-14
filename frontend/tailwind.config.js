/** Design tokens for the Survey Platform — a "field survey / cartography" aesthetic:
 *  ink-navy + signal-teal + amber accent, with a monospace face for coordinates/data,
 *  and a subtle grid texture echoing graph paper / map grids used in field research.
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: '#F6F5F1',
        ink: {
          50: '#EEF1F2',
          100: '#D7DEE1',
          200: '#AFC0C6',
          300: '#87A1AA',
          400: '#4C6873',
          500: '#233B44',
          600: '#1B2E36',
          700: '#16232A',
          800: '#111B20',
          900: '#0B1215',
        },
        signal: {
          50: '#EAFBF8',
          100: '#CDF5EE',
          200: '#9BEBDE',
          300: '#63DBC9',
          400: '#2FA8A0',
          500: '#1F8A82',
          600: '#186E68',
          700: '#125552',
          800: '#0D3E3C',
        },
        amber: {
          50: '#FDF4E4',
          100: '#FAE6C0',
          300: '#EFC06B',
          400: '#E2A33D',
          500: '#C7862A',
          600: '#9C6A20',
        },
        coral: {
          400: '#E2673D',
          500: '#C74F28',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(27,46,54,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(27,46,54,0.06) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '24px 24px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(11,18,21,0.06), 0 8px 24px -8px rgba(11,18,21,0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
