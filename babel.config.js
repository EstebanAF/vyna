module.exports = function (api) {
  api.cache(true)
  let plugins = []

  // Keep plugins empty; NativeWind preset includes react-native-worklets/plugin internally

  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],

    plugins
  }
}
