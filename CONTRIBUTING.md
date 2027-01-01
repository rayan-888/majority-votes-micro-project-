# Contributing

## Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run test
npm run lint
npm run build
```

Keep algorithm behavior in `src/engine/majority.ts`, UI in `src/components`, and visual design tokens in `src/styles.css`.
Use the existing Vitest suite for correctness changes and compare divide-and-conquer results against `bruteForceMajority`.
