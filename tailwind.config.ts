import type { Config } from 'tailwindcss'

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        canvas: token('canvas'), surface: token('surface'), line: token('line'),
        ink: token('ink'), muted: token('muted'), accent: token('accent'), copied: token('copied'),
      },
      transitionTimingFunction: { snap: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    },
  },
} satisfies Config
