import type { Config } from 'tailwindcss';

// Cores por papel: os valores ficam em src/app/globals.css (claro em :root, escuro em data-theme=dark).
const papeis = [
  'fundo', 'superficie', 'rebaixo', 'tinta', 'tinta-2', 'tinta-3', 'linha', 'linha-forte',
  'acao', 'acao-forte', 'acao-suave', 'acao-texto',
  'ok', 'ok-suave', 'alerta', 'alerta-suave', 'erro', 'erro-suave', 'foco',
];

const config: Config = {
  content: ['./src/components/**/*.{ts,tsx}', './src/app/**/*.{ts,tsx}'],
  theme: {
    // Escala 1,25 a partir de 16px (15 = leitura compacta, 13 = rótulo)
    fontSize: {
      xs: ['13px', '1.5'],
      sm: ['15px', '1.55'],
      base: ['16px', '1.6'],
      lg: ['20px', '1.45'],
      xl: ['20px', '1.35'],
      '2xl': ['25px', '1.25'],
      '3xl': ['31px', '1.2'],
      '4xl': ['39px', '1.1'],
      '5xl': ['49px', '1.05'],
      '6xl': ['61px', '1'],
    },
    extend: {
      colors: Object.fromEntries(papeis.map((papel) => [papel, `var(--${papel})`])),
      borderRadius: { lg: '8px', xl: '8px', '2xl': '12px' },
      fontFamily: {
        sans: ['var(--font-archivo)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
