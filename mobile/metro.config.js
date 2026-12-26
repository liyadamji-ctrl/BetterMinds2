const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Plain TypeScript shared with the website, so both use the same resume formats,
// scoring, search links and wording. Nothing in these folders may import packages.
config.watchFolders = [
  'resume-builder/formats',
  'interview',
  'discovery/lib',
  'cover-letters/lib',
].map((dir) => path.resolve(__dirname, '../src/features', dir));

module.exports = config;
