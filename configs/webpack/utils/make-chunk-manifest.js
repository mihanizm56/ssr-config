import { getFormattedChunkGroup } from './get-formatted-chunk-group';

export const makeChunkManifest = ({
  chunkGroups,
  getPublicPath,
  buildPath,
  withInlineCss,
}) =>
  chunkGroups.reduce((acc, chunkGroup) => {
    const chunkGroupName = chunkGroup.name;

    const { js, css, inlineCss } = getFormattedChunkGroup({
      chunks: chunkGroup.chunks,
      getPublicPath,
      buildPath,
      withInlineCss,
    });

    return {
      ...acc,
      [chunkGroupName]: {
        ...acc[chunkGroupName],
        js,
        css,
        ...(inlineCss.length > 0 ? { inlineCss } : {}),
      },
    };
  }, {});
