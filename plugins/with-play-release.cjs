const { withAppBuildGradle } = require("expo/config-plugins");
function configure(source) {
  const marker = "// indic-bhasha-play";
  if (source.includes(marker)) {
    if (
      !source.includes(
        "versionCode = (project.findProperty('playVersionCode')",
      ) ||
      source.split(marker)[1].split("}")[0].includes("signingConfig")
    )
      throw Error("Unexpected release configuration");
    return source;
  }
  const release =
    /(\brelease\s*\{(?:\s*\/\/[^\n]*)*\s*)signingConfig signingConfigs\.debug\b/;
  if (!release.test(source) || !/^\s*versionCode \d+\s*$/m.test(source))
    throw Error(
      "Unexpected Android template. Review release signing before building.",
    );
  return source
    .replace(release, "$1" + marker)
    .replace(
      /^(\s*versionCode )(\d+)\s*$/m,
      "$1= (project.findProperty('playVersionCode') ?: '$2').toInteger()",
    );
}
module.exports = (config) =>
  withAppBuildGradle(config, (mod) => {
    mod.modResults.contents = configure(mod.modResults.contents);
    return mod;
  });
module.exports.configure = configure;
