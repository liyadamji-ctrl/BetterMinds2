const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Shared with the website: the resume formats (questions and layouts) and the
// interview types and scoring. They are plain TypeScript with no packages.
config.watchFolders = ['resume-builder/formats', 'interview'].map((dir) =>
  path.resolve(__dirname, '../src/features', dir),
);

module.exports = config;
