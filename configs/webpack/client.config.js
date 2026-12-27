/* eslint-disable @typescript-eslint/camelcase */
/* eslint-disable import/no-extraneous-dependencies */

import 'colors';

import webpack from 'webpack';
import TerserPlugin from 'terser-webpack-plugin';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import { BundleAnalyzerPlugin } from 'webpack-bundle-analyzer';
import WebpackBar from 'webpackbar';
import CssMinimizerPlugin from 'css-minimizer-webpack-plugin';
import lightningcss from 'lightningcss';
import browserslist from 'browserslist';
import { appPaths } from '../../utils/paths';
import common, {
  getIsProduction,
  isAnalyze,
  getStyleLoadersConfig,
  disabledProgress,
  getSWCLoader,
  withInlineCss,
} from './common.config';
import { ChunkManifestPlugin } from './utils/chunk-manifest-plugin';

const isProduction = getIsProduction();

export const browserslistConfig =
  // eslint-disable-next-line global-require, security/detect-non-literal-require, import/no-dynamic-require
  require(appPaths.packageJson).browserslist || 'last 3 versions';

export default {
  ...common,
  name: 'client',
  target: 'web',
  entry: {
    client: './src/client/index.tsx',
  },
  output: {
    ...common.output,
    path: `${appPaths.root}/build/static/assets`,
    filename: isProduction ? '[name].[chunkhash:16].js' : '[name].js',
    chunkFilename: isProduction
      ? '[name].[chunkhash:16].chunk.js'
      : '[name].chunk.js',
  },
  // Webpack мутирует resolve объект, клонируем чтобы избежать этого
  // https://github.com/webpack/webpack/issues/4817
  resolve: {
    ...common.resolve,
    fallback: {
      fs: false,
      net: false,
      tls: false,
    },
  },

  module: {
    ...common.module,
    rules: [
      ...common.module.rules,
      getSWCLoader(),
      ...getStyleLoadersConfig(false),
    ],
  },

  plugins: [
    ...common.plugins,

    new webpack.DefinePlugin({
      'process.env.BROWSER': true,
      __SERVER__: false,
      __CLIENT__: true,
      'process.env': JSON.stringify(process.env),
    }),

    // Создание манифеста чанков по группам (chunk-manifest.json) для SSR
    new ChunkManifestPlugin({
      output: `${appPaths.build}/chunk-manifest.json`,
      buildPath: appPaths.build,
      withInlineCss,
      isProduction,
    }),

    new MiniCssExtractPlugin({
      ignoreOrder: true,
      filename: isProduction ? '[name].[contenthash:8].css' : '[name].css',
      chunkFilename: isProduction
        ? '[name].[contenthash:16].chunk.css'
        : '[name].chunk.css',
    }),

    !disabledProgress &&
      new WebpackBar({
        name: 'client',
        color: 'green',
      }),

    // Webpack Bundle Analyzer
    // https://github.com/th0r/webpack-bundle-analyzer
    isProduction && isAnalyze && new BundleAnalyzerPlugin(),
  ].filter(Boolean),

  optimization: {
    minimize: isProduction,
    minimizer: [
      new TerserPlugin({ minify: TerserPlugin.swcMinify }),
      // lightningcss fast and effective minifier
      new CssMinimizerPlugin({
        minify: CssMinimizerPlugin.lightningCssMinify,
        minimizerOptions: {
          targets: lightningcss.browserslistToTargets(
            browserslist(browserslistConfig),
          ),
        },
      }),
    ],
    runtimeChunk: {
      name: entrypoint => `runtime-${entrypoint.name}`,
    },
    // Создание общих чанков с переиспользуемым функционалом
    splitChunks: {
      // It's recommended to use either the defaults or optimization.splitChunks: { chunks: 'all' }.
      // https://webpack.js.org/migrate/5/
      chunks: 'all',
    },
  },
};
