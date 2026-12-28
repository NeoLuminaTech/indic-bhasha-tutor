// ExpoModulesJSI 58.0.24, Swift 6.2. Keep the entire temporary allocation
// on JavaScriptActor instead of capturing a pointer across actor isolation.
import { readFileSync, writeFileSync } from "node:fs";
if (process.platform === "darwin") {
  const root = "node_modules/expo-modules-jsi/";
  const version = JSON.parse(
    readFileSync(root + "package.json", "utf8"),
  ).version;
  if (version !== "58.0.24")
    throw Error("Recheck ExpoModulesJSI Swift compatibility before updating");
  const file =
    root + "apple/Sources/ExpoModulesJSI/Runtime/Values/JavaScriptObject.swift";
  const source = readFileSync(file, "utf8");
  if (!source.includes("@JavaScriptActor\nprivate func withEncodedValue(")) {
    const patched = source
      .replace(
        /  public func setProperty\(\n(    _ [^\n]+\n    encodingWith encode:)/g,
        "  @JavaScriptActor\n  public func setProperty(\n$1",
      )
      .replace(
        /\/\/\/ Nonisolated, like .*\n\/\/\/ standard library .*\nprivate func withEncodedValue\(/,
        "@JavaScriptActor\nprivate func withEncodedValue(",
      )
      .replace(
        "nonisolated(unsafe) let slot = buffer.baseAddress!",
        "let slot = buffer.baseAddress!",
      )
      .replace(
        "try JavaScriptActor.assumeIsolated {\n        try encode(JavaScriptValue.Slot(slot), runtime)\n      }",
        "try encode(JavaScriptValue.Slot(slot), runtime)",
      );
    if (
      !patched.includes("@JavaScriptActor\nprivate func withEncodedValue(") ||
      patched.includes(
        "try JavaScriptActor.assumeIsolated {\n        try encode(JavaScriptValue.Slot(slot), runtime)",
      )
    )
      throw Error("Unexpected Swift source");
    writeFileSync(file, patched);
  }
}
