const path = require('node:path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = (_env, argv = {}) => ({
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'index-bundle.js',
    clean: true,
  },
  devServer: {
    host: '127.0.0.1',
    hot: true,
    port: 9001,
    static: { directory: path.join(__dirname, 'public') },
    historyApiFallback: true,
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        // Keep Babel's JSX transform in the same mode as React's Webpack bundle.
        use: { loader: 'babel-loader', options: { envName: argv.mode ?? 'development' } },
      },
      { test: /\.scss$/, use: [MiniCssExtractPlugin.loader, 'css-loader', 'sass-loader'] },
      { test: /\.css$/, use: [MiniCssExtractPlugin.loader, 'css-loader'] },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({ template: './public/index.html', favicon: './public/favicon.ico' }),
    new MiniCssExtractPlugin({ filename: '[name].css' }),
  ],
});
