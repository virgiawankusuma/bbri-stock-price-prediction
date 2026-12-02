const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
  entry: {
    app: path.resolve(__dirname, 'src/scripts/index.js'),
  },
  output: {
    filename: '[name].bundle.js',
    path: path.resolve(__dirname, 'dist'),
    publicPath: 'auto',
  },
  module: {
    rules: [
      {
        test: /\.(png|jpe?g|gif)$/i,
        type: 'asset/resource',
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, 'src/index.html'),
    }),
    new CopyWebpackPlugin({
      patterns: [
        {
          from: path.resolve(__dirname, 'src/public/images/favicon.png'),
          to: 'images/favicon.png',
        },
        {
          from: path.resolve(__dirname, 'src/public/images/illustration2.png'),
          to: 'images/illustration2.png',
        },
        {
          from: path.resolve(__dirname, 'src/public/data/BBRI.json'),
          to: 'data/BBRI.json',
        },
        {
          from: path.resolve(__dirname, 'src/public/model/tfjs_model_json/model.json'),
          to: 'model/tfjs_model_json/model.json',
        },
        {
          from: path.resolve(__dirname, 'src/public/model/tfjs_model_json/group1-shard1of1.bin'),
          to: 'model/tfjs_model_json/group1-shard1of1.bin',
        },
      ],
    }),
  ],
};
