import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const groups = new Map();
const manual = [];
for (const [folder, pkg] of Object.entries(lock.packages)) {
  if (!folder || pkg.dev || pkg.link) continue;
  const name =
    folder.split("node_modules/").pop() +
    "@" +
    pkg.version +
    " (" +
    (pkg.license ?? "unknown") +
    ")";
  let files = [];
  try {
    files = readdirSync(folder)
      .filter((f) => /^(licen[cs]e|copying|notice)(\.(md|txt))?$/i.test(f))
      .sort();
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  if (!files.length) {
    manual.push(name);
    continue;
  }
  const notice = files
    .map((f) => readFileSync(path.join(folder, f), "utf8").trim())
    .join("\n\n");
  const packages = groups.get(notice) ?? [];
  packages.push(name);
  groups.set(notice, packages);
}
writeFileSync(
  "docs/NOTICES.txt",
  [
    "Indic Bhasha Tutor • npm runtime notices (draft)",
    "Check native libraries and these unresolved or platform-specific entries before distribution.",
    ...manual,
    ...Array.from(
      groups,
      ([notice, names]) => "\n" + names.join("\n") + "\n\n" + notice,
    ),
  ].join("\n") + "\n",
);
