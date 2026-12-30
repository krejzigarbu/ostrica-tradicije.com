import next from 'eslint-config-next/core-web-vitals'
import ts from 'eslint-config-next/typescript'
const config = [...next, ...ts, {
  ignores: ['.next/**', '.local/**', 'media/**', 'src/payload-types.ts', '**/importMap.js', 'next-env.d.ts', 'src/migrations/**'],
}]
export default config
