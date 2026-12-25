const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// The resume formats (questions and layouts) are shared with the website, so a
// resume looks the same in both. They are plain TypeScript with no packages.
const formats = path.resolve(__dirname, '../src/features/resume-builder/formats');
config.watchFolders = [formats];

module.exports = config;
