const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const fs = require('fs');

// Normalize to the OS's canonical drive-letter casing. Without this, if the
// process that launched `react-native start` (e.g. an IDE run task) passed a
// lowercase drive letter (e.g. "d:\...") while node_modules resolve via the
// uppercase form ("D:\..."), Metro's resolver treats them as different paths
// and fails to find files that are actually present (Windows-only issue).
const projectRoot = (fs.realpathSync.native || fs.realpathSync)(__dirname);

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const defaultConfig = getDefaultConfig(projectRoot);

const config = {
  projectRoot,
  resolver: {
    assetExts: [...defaultConfig.resolver.assetExts, 'pdf'],
  },
};

module.exports = mergeConfig(defaultConfig, config);
