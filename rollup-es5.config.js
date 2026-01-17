import typescript from '@rollup/plugin-typescript'

export default {
  input: 'src/index.ts',
  output: {
    format: 'umd',
    dir: 'dist-es5',
    name: 'vmstat converter'
  },
  plugins: [
    typescript({
      tsconfig: './tsconfig-es5.json'
    })
  ]
}

// vi: se ts=2 sw=2 et:
