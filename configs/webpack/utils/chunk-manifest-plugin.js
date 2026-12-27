import fs from 'fs';
import { makeChunkManifest } from './make-chunk-manifest';

const PLUGIN_NAME = 'ChunkManifestPlugin';

const getPublicPathPrefix = publicPath => {
  if (typeof publicPath !== 'string' || publicPath === 'auto') {
    throw new Error(
      `${PLUGIN_NAME} supports only a string output.publicPath, got: ${publicPath}`,
    );
  }

  return publicPath;
};

export class ChunkManifestPlugin {
  constructor({ output, buildPath, withInlineCss, isProduction }) {
    this.options = { output, buildPath, withInlineCss, isProduction };
  }

  apply(compiler) {
    compiler.hooks.done.tap(PLUGIN_NAME, stats => {
      const { output, buildPath, withInlineCss, isProduction } = this.options;

      try {
        const publicPath = getPublicPathPrefix(
          stats.compilation.outputOptions.publicPath,
        );

        const chunkFiles = makeChunkManifest({
          chunkGroups: stats.compilation.chunkGroups,
          getPublicPath: fileName => `${publicPath}${fileName}`,
          buildPath,
          withInlineCss,
        });

        fs.writeFileSync(output, JSON.stringify(chunkFiles, null, 2));
      } catch (err) {
        console.error(`ERROR: Cannot write ${output}: `, err);

        if (isProduction) {
          process.exit(1);
        }
      }
    });
  }
}
