import typescript from '@rollup/plugin-typescript'

export default {
  input: 'src/index.ts',
  output: {
    format: 'es',
    dir: 'dist',
    name: 'vmstat converter'
  },
  plugins: [
    typescript({
      tsconfig: './tsconfig-dist.json'
    })
  ]
}

// vi: se ts=2 sw=2 et:
