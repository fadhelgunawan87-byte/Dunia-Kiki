// app.json holds the config. EXPO_BASE_URL (e.g. /Dunia-Kiki) builds the web version for a sub-path, like GitHub Pages.
module.exports = ({ config }) =>
  process.env.EXPO_BASE_URL ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.EXPO_BASE_URL } } : config;
