import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  rmSync,
} from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { GoogleAuth } from "google-auth-library";
const root = fileURLToPath(new URL("../", import.meta.url));
const app = JSON.parse(readFileSync(resolve(root, "app.json"), "utf8")).expo;
const pkg = app.android.package;
const help = `npm run play -- build|validate|upload|deploy --code NUMBER [--track internal|production] [--publish] [--confirm PACKAGE:TRACK:CODE]
build signs locally. validate uploads a temporary edit and discards it.
upload commits the existing bundle. deploy builds and uploads.
Defaults to an internal draft. Production or --publish requires --confirm.
See docs/google-play.md.`;

export function options(args) {
  const { values: v, positionals: p } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      code: { type: "string" },
      track: { type: "string", default: "internal" },
      publish: { type: "boolean" },
      confirm: { type: "string" },
    },
  });
  const action = p[0];
  if (
    p.length !== 1 ||
    !["build", "validate", "upload", "deploy"].includes(action)
  )
    throw Error(help);
  if (!/^[1-9]\d*$/.test(v.code) || Number(v.code) > 2100000000)
    throw Error("Provide a positive --code up to 2100000000.");
  if (!["internal", "production"].includes(v.track))
    throw Error("Unknown track");
  if (action === "build" && (v.publish || v.confirm || v.track !== "internal"))
    throw Error("Build only accepts --code");
  const confirmation = [pkg, v.track, v.code].join(":");
  if ((v.track === "production" || v.publish) && v.confirm !== confirmation)
    throw Error("Review the target and supply --confirm " + confirmation);
  return {
    action,
    code: v.code,
    track: v.track,
    status: v.publish ? "completed" : "draft",
  };
}
function required(name) {
  if (!process.env[name]) throw Error("Missing " + name);
  return process.env[name];
}
function run(bin, args, extra = {}, cwd = root) {
  const env = { ...process.env };
  for (const name of Object.keys(env))
    if (name.startsWith("PLAY_") || name === "GOOGLE_APPLICATION_CREDENTIALS")
      delete env[name];
  execFileSync(bin, args, { cwd, stdio: "inherit", env: { ...env, ...extra } });
}
export function signing(file, source) {
  const alias = required("PLAY_KEY_ALIAS");
  const store = resolve(required("PLAY_KEYSTORE"));
  if (
    !existsSync(store) ||
    alias.startsWith("-") ||
    alias.toLowerCase() === "androiddebugkey" ||
    store.endsWith("/debug.keystore")
  )
    throw Error("Supply a dedicated upload keystore and alias");
  const args = ["-keystore", store, "-storepass:env", "PLAY_STORE_PASSWORD"];
  const env = { PLAY_STORE_PASSWORD: required("PLAY_STORE_PASSWORD") };
  if (source) {
    run(
      "jarsigner",
      [
        ...args,
        "-keypass:env",
        "PLAY_KEY_PASSWORD",
        "-signedjar",
        file,
        source,
        alias,
      ],
      { ...env, PLAY_KEY_PASSWORD: required("PLAY_KEY_PASSWORD") },
    );
  }
  run("jarsigner", ["-verify", "-strict", ...args, file, alias], env);
}
function build(file, code) {
  for (const key of [
    "PLAY_KEYSTORE",
    "PLAY_STORE_PASSWORD",
    "PLAY_KEY_ALIAS",
    "PLAY_KEY_PASSWORD",
  ])
    required(key);
  if (!existsSync(required("PLAY_KEYSTORE")))
    throw Error("Upload keystore not found");
  if (existsSync(file))
    throw Error("Bundle exists. Use upload or move it before rebuilding.");
  run("npm", ["run", "check"]);
  const env = { CI: "1", NODE_ENV: "production", EXPO_NO_DOTENV: "1" };
  run(
    process.execPath,
    [
      "node_modules/expo/bin/cli",
      "prebuild",
      "--platform",
      "android",
      "--no-install",
    ],
    env,
  );
  const source = resolve(
    root,
    "android/app/build/outputs/bundle/release/app-release.aab",
  );
  rmSync(source, { force: true });
  run(
    "./gradlew",
    [
      ":app:bundleRelease",
      "-PplayVersionCode=" + code,
      "--no-daemon",
      "--max-workers=2",
    ],
    env,
    resolve(root, "android"),
  );
  mkdirSync(resolve(root, "build/play"), { recursive: true });
  try {
    signing(file, source);
  } catch (e) {
    rmSync(file, { force: true });
    throw e;
  }
}
async function digest(file) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest("hex");
}
async function client() {
  const auth = new GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/androidpublisher"],
  });
  const credentials = await auth.getClient().catch(() => {
    throw Error(
      "Google authentication failed. Check Application Default Credentials.",
    );
  });
  return async (method, path, data, file) => {
    const token = await credentials.getAccessToken();
    if (!token.token) throw Error("Missing Google access token");
    const url =
      "https://androidpublisher.googleapis.com" +
      (file ? "/upload" : "") +
      "/androidpublisher/v3/applications/" +
      pkg +
      "/edits" +
      path;
    const headers = {
      Authorization: "Bearer " + token.token,
      "Content-Type": file ? "application/octet-stream" : "application/json",
    };
    if (file) headers["Content-Length"] = String(statSync(file).size);
    const response = await fetch(url, {
      method,
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(600000),
      body: file ? createReadStream(file) : JSON.stringify(data),
      duplex: "half",
    });
    const body = await response.json().catch(() => null);
    if (!response.ok)
      throw Error(
        "Play API " +
          response.status +
          " " +
          (body?.error?.message || method + " " + path),
      );
    return body;
  };
}
export async function publish(plan, file, hash, request) {
  const { track, code, status, action } = plan;
  const edit = await request("POST", "", {});
  if (!edit?.id) throw Error("Play did not return an edit ID");
  const base = "/" + encodeURIComponent(edit.id);
  const path = base + "/tracks/" + track;
  let committed = false;
  try {
    const current = await request("GET", path);
    if (
      current?.track !== track ||
      current.releases?.some(
        (r) =>
          r.status !== "completed" ||
          r.versionCodes.some((c) => Number(c) >= Number(code)),
      )
    )
      throw Error(
        "Track has a pending rollout, draft or newer version. Review Play Console.",
      );
    const bundle = await request(
      "POST",
      base + "/bundles?uploadType=media",
      undefined,
      file,
    );
    if (
      String(bundle?.versionCode) !== code ||
      bundle.sha256?.toLowerCase() !== hash
    )
      throw Error("Play returned a different version code or SHA-256");
    await request("PUT", path, {
      track,
      releases: [{ versionCodes: [code], status }],
    });
    await request("POST", base + ":validate");
    if (action === "validate") return;
    await request("POST", base + ":commit");
    committed = true;
  } finally {
    if (!committed)
      await request("DELETE", base).catch(() =>
        console.warn(
          "Unable to discard edit. Check Play Console before retrying.",
        ),
      );
  }
}
async function main() {
  const args = process.argv.slice(2);
  if (!args.length || args.includes("--help")) return console.log(help);
  const plan = options(args);
  const file = resolve(root, "build/play", pkg + "-" + plan.code + ".aab");
  if (plan.action === "deploy" || plan.action === "build")
    build(file, plan.code);
  else signing(file);
  const hash = await digest(file);
  console.log(file, "SHA-256", hash);
  if (plan.action === "build") return;
  console.log(plan.action, pkg, plan.track, plan.code, plan.status);
  await publish(plan, file, hash, await client());
  console.log(
    plan.action === "validate"
      ? "Validation passed. No release committed."
      : "Play edit committed. Check review and availability in Play Console.",
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
