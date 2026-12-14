/* eslint-disable import/no-extraneous-dependencies */

import webpack from 'webpack';
import webpackConfig from '../configs/webpack';
import { getInjectedConfig } from './get-injected-config';
import { showStatsErrors } from './utils/show-stats-errors';

const bundle = () => {
  return new Promise(async (resolve, reject) => {
    const injectedConfig = await getInjectedConfig(webpackConfig);

    const compiler = webpack(injectedConfig);

    compiler.run((err, stats) => {
      // filesystem-кэш webpack записывается на диск только при закрытии компилятора
      compiler.close(closeErr => {
        if (err || closeErr) {
          return reject(err || closeErr);
        }

        if (stats.hasErrors()) {
          showStatsErrors(stats);

          return reject(new Error('Webpack compilation errors'));
        }

        return resolve();
      });
    });
  });
};

export default bundle;
