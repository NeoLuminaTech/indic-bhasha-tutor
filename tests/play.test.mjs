import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import plugin from "../plugins/with-play-release.cjs";
import { options, publish, signing } from "../scripts/play.mjs";
const base = ["upload", "--code", "42"];
test("release configuration keeps debug signing only for debug", () => {
  const src =
    "versionCode 1\ndebug { signingConfig signingConfigs.debug }\nrelease {\n // caution\n signingConfig signingConfigs.debug\n}";
  const configured = plugin.configure(src);
  assert.equal(plugin.configure(configured), configured);
  assert.match(configured, /versionCode = .*playVersionCode/);
  assert.equal(configured.match(/signingConfigs.debug/g).length, 1);
  assert.throws(() => plugin.configure("release {}"));
});
test("release defaults and confirmation bind package, track and code", () => {
  assert.deepEqual(options(base), {
    action: "upload",
    code: "42",
    status: "draft",
    track: "internal",
  });
  for (const flags of [
    ["--publish"],
    ["--track", "production"],
    ["--track", "prod"],
    ["--publish", "--confirm", "com.indicbhasha.tutor:internal:41"],
  ])
    assert.throws(() => options([...base, ...flags]));
  assert.equal(
    options([
      ...base,
      "--track",
      "production",
      "--publish",
      "--confirm",
      "com.indicbhasha.tutor:production:42",
    ]).status,
    "completed",
  );
  for (const v of ["0", "-1", "1.5", "2100000001"])
    assert.throws(() => options(["build", "--code", v]));
});
function play({ releases = [], sha256 = "abc", fail = false } = {}) {
  const calls = [];
  const request = async (method, path, data) => {
    calls.push({ method, path, data });
    if (!path) return { id: "123" };
    if (method === "GET") return { track: "internal", releases };
    if (path.includes("bundles")) return { versionCode: 42, sha256 };
    if (fail && path.endsWith(":validate")) throw Error("validation failed");
  };
  return { calls, request };
}
test("Play commit happens only after track assignment and validation", async () => {
  const { request, calls } = play();
  await publish(options(base), "bundle", "abc", request);
  assert.deepEqual(
    calls.map((c) => c.path),
    [
      "",
      "/123/tracks/internal",
      "/123/bundles?uploadType=media",
      "/123/tracks/internal",
      "/123:validate",
      "/123:commit",
    ],
  );
  assert.deepEqual(calls[3].data.releases, [
    { versionCodes: ["42"], status: "draft" },
  ]);
});
test("validation only discards the edit", async () => {
  const { request, calls } = play();
  await publish(
    { ...options(base), action: "validate" },
    "bundle",
    "abc",
    request,
  );
  assert.equal(calls.at(-1).method, "DELETE");
  assert.ok(!calls.some((c) => c.path.includes(":commit")));
});
test("pending releases, stale versions, checksum mismatch and rejected edits never commit", async () => {
  for (const scenario of [
    { releases: [{ status: "inProgress" }] },
    { releases: [{ status: "completed", versionCodes: ["50"] }] },
    { sha256: "invalid" },
    { fail: true },
  ]) {
    const { request, calls } = play(scenario);
    await assert.rejects(publish(options(base), "bundle", "abc", request));
    assert.equal(calls.at(-1).method, "DELETE");
    assert.ok(!calls.some((c) => c.path.includes(":commit")));
  }
});
test("sign and verify an archive with a disposable JDK upload key", () => {
  const dir = mkdtempSync(join(tmpdir(), "play-test-"));
  const env = process.env;
  try {
    const password = randomUUID();
    process.env = {
      ...env,
      PLAY_KEYSTORE: join(dir, "upload.p12"),
      PLAY_STORE_PASSWORD: password,
      PLAY_KEY_PASSWORD: password,
      PLAY_KEY_ALIAS: "upload",
    };
    execFileSync("keytool", [
      "-genkeypair",
      "-keystore",
      process.env.PLAY_KEYSTORE,
      "-storepass:env",
      "PLAY_STORE_PASSWORD",
      "-keyalg",
      "RSA",
      "-alias",
      "upload",
      "-validity",
      "1000",
      "-dname",
      "CN=Test",
    ]);
    writeFileSync(join(dir, "test.txt"), "fixture");
    execFileSync("jar", ["cf", "unsigned.jar", "test.txt"], { cwd: dir });
    const file = join(dir, "signed.jar");
    signing(file, join(dir, "unsigned.jar"));
    signing(file);
    process.env.PLAY_KEY_ALIAS = "androiddebugkey";
    assert.throws(() => signing(file), /dedicated/);
  } finally {
    process.env = env;
    rmSync(dir, { recursive: true, force: true });
  }
});
