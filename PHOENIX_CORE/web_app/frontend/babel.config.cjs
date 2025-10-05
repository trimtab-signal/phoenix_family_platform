module.exports = function (api) {
  api.cache(true)
  return {
    presets: [
      ['@babel/preset-env', { targets: { node: 'current' } }],
      ['@babel/preset-typescript', { jsxPragma: 'React' }],
      ['@babel/preset-react', { runtime: 'automatic' }]
    ],
    plugins: []
  }
}
