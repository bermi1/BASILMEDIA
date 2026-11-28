/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand tokens (logo blue + white). Every token is a CSS variable: :root holds the back-office values and
        // .theme-auto / .pub (index.css) collapse them onto the public site's palette (logo blue, one flat navy,
        // sky for text on navy, paper, ice, ink, muted).
        basil: {
          // the accent: #0F6EC2 in the back office, the exact logo blue #0C71B9 on the public site (index.css)
          DEFAULT: 'rgb(var(--bm-blue) / <alpha-value>)',
          deep: 'rgb(var(--bm-deep) / <alpha-value>)',
          night: 'rgb(var(--bm-night) / <alpha-value>)',
          ice: 'rgb(var(--bm-ice) / <alpha-value>)',
          mist: 'rgb(var(--bm-mist) / <alpha-value>)',
          sky: 'rgb(var(--bm-sky) / <alpha-value>)',
          soft: 'rgb(var(--bm-soft) / <alpha-value>)',
          bright: 'rgb(var(--bm-bright) / <alpha-value>)',
          line: 'rgb(var(--bm-line) / <alpha-value>)',
          edge: 'rgb(var(--bm-edge) / <alpha-value>)',
          ink: 'rgb(var(--bm-ink) / <alpha-value>)',
          muted: 'rgb(var(--bm-muted) / <alpha-value>)',
          haze: 'rgb(var(--bm-haze) / <alpha-value>)',
          frost: 'rgb(var(--bm-frost) / <alpha-value>)',
        },
        gold: '#C9A84C',
        // Second brand accent: warm "sun" gold, used sparingly for highlights and live moments.
        sun: { DEFAULT: '#F5B942', soft: '#FDE7B0', deep: '#B7791F' },
      },
      fontFamily: {
        // Headings: Inter Tight in the back office; the public site swaps in Newsreader (an editorial serif) via
        // --font-display in index.css. Inter for all running text and labels.
        display: ['var(--font-display)'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 16px 36px rgba(10,47,92,0.16)',
        glow: '0 8px 20px -8px rgba(15,110,194,0.45)',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'marquee-reverse': { from: { transform: 'translateX(-50%)' }, to: { transform: 'translateX(0)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        glow: { '0%,100%': { opacity: '.5', transform: 'scale(1)' }, '50%': { opacity: '.9', transform: 'scale(1.08)' } },
        pulseRing: { '0%': { boxShadow: '0 0 0 0 rgba(15,110,194,0.5)' }, '100%': { boxShadow: '0 0 0 34px rgba(15,110,194,0)' } },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        'marquee-reverse': 'marquee-reverse 46s linear infinite',
        float: 'float 6s ease-in-out infinite',
        glow: 'glow 7s ease-in-out infinite',
        pulseRing: 'pulseRing 1.2s ease-out infinite',
      },
    },
  },
  plugins: [],
};
