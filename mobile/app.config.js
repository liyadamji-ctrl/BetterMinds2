// PREPPED_TEST gives test installs their own ID. An ID used with a free Apple ID
// may not be available to the paid developer account later.
module.exports = ({ config }) =>
  process.env.PREPPED_TEST
    ? { ...config, name: 'Prepped Test', ios: { ...config.ios, bundleIdentifier: 'live.prepped.app.test' } }
    : config;
