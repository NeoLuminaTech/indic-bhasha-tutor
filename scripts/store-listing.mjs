import fs from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../store/google-play/", import.meta.url)));
const read = (name) => fs.readFileSync(name, "utf8").trim();
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const png = (file, w, h, type) => {
  const data = fs.readFileSync(file);
  assert.equal(data.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", file);
  assert.equal(data.readUInt32BE(16), w, file);
  assert.equal(data.readUInt32BE(20), h, file);
  assert.equal(data[24], 8, file);
  assert.equal(data[25], type, file);
  assert(
    data.length <= 1024 * 1024 * (file.endsWith("/icon.png") ? 1 : 8),
    file,
  );
};
const icon = "en-US/icon.png";
png(icon, 512, 512, 6);
png("../../assets/brand/icon.png", 1024, 1024, 2);
png("../../assets/brand/foreground.png", 1024, 1024, 6);
const screens = fs
  .readdirSync("en-US/phone")
  .filter((f) => f.endsWith(".png"))
  .sort();
assert.equal(screens.length, 8);
for (const s of screens) png("en-US/phone/" + s, 1080, 1920, 2);
const fields = [
  ["title", "App name", 30],
  ["short-description", "Short description", 80],
  ["full-description", "Full description", 4000],
  ["release-notes", "Release notes", 500],
];
const languages = ["en-US", "ta-IN"];
const sections = languages
  .map((lang) => {
    png(lang + "/feature-graphic.png", 1024, 500, 2);
    const alt = read(lang + "/alt-text.txt").split("\n");
    assert.equal(alt.length, 10);
    const text = fields
      .map(([file, label, limit]) => {
        const value = read(lang + "/" + file + ".txt");
        assert(value.length > 0 && value.length <= limit, lang + " " + file);
        console.log(lang, label, value.length + "/" + limit);
        return `<article><header><strong>${label}</strong><small>${value.length} / ${limit}</small><button type="button">Copy</button></header><p lang="${lang}">${esc(value)}</p></article>`;
      })
      .join("");
    return `<section id="${lang}"><img class="hero" src="${lang}/feature-graphic.png" alt="${esc(alt[1])}"><div class="grid"><div>${text}</div><aside><h2>Phone screenshots</h2><div class="shots">${screens.map((s, i) => `<a href="en-US/phone/${s}"><img src="en-US/phone/${s}" alt="${esc(alt[i + 2])}"></a>`).join("")}</div><a href="${lang}/alt-text.txt">Image descriptions</a></aside></div></section>`;
  })
  .join("");
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Indic Bhasha Tutor · Google Play</title>
<style>*{box-sizing:border-box}body{font:16px/1.6 system-ui;color:#172142;background:#f3f5fe;margin:auto;padding:24px;max-width:1072px}header,nav{display:flex;align-items:center;gap:14px;flex-wrap:wrap}nav img{width:76px;border-radius:18px}h1{font-size:clamp(20px,4vw,30px);margin:0 auto 0 0}a,button{color:#4034b4;font-weight:650}button{cursor:pointer;background:#eeedff;border:none;padding:9px 14px;border-radius:9px}section{margin:24px 0 56px}.hero{width:100%;display:block;border-radius:20px}.grid{display:grid;grid-template-columns:1.2fr 1fr;gap:24px}article{background:white;padding:20px;border-radius:18px;margin-top:18px}small{margin-left:auto;color:#435072}p{white-space:pre-line;margin:10px 0 0}.shots{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.shots img{width:100%;border:1px solid #d5dbef;border-radius:14px}footer{padding:16px 0} @media(max-width:740px){.grid{display:block}body{padding:12px}}</style>
<nav><a href="${icon}"><img src="${icon}" alt="Play icon"></a><h1>Indic Bhasha Tutor</h1><a href="#en-US">English</a><a href="#ta-IN">தமிழ்</a></nav>
<p>Google Play · ${esc(JSON.parse(read("../../app.json")).expo.version)} · Review draft</p><p>These Android captures show the internal preview. Replace them after release approval. Select an image to view its original size.</p>
${sections}<footer><a href="README.md">Publishing checklist</a> · <a href="public/privacy/index.html">Privacy policy</a></footer>
<script>for(const b of document.querySelectorAll('button'))b.onclick=async()=>{const p=b.closest('article').querySelector('p');try{await navigator.clipboard.writeText(p.textContent);b.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selected'}setTimeout(()=>b.textContent='Copy',1800)}</script></html>`;
fs.writeFileSync("preview.html", html);
fs.mkdirSync("../../build/store", { recursive: true });
const archive = "../../build/store/indic-bhasha-tutor-google-play.zip";
fs.rmSync(archive, { force: true });
execFileSync("zip", [
  "-q",
  "-X",
  "-r",
  archive,
  "README.md",
  "preview.html",
  "public",
  "en-US",
  "ta-IN",
  "source",
  "-x",
  "*/.DS_Store",
]);
execFileSync(
  "zip",
  [
    "-q",
    "-X",
    "build/store/indic-bhasha-tutor-google-play.zip",
    "assets/brand/icon.png",
    "assets/brand/foreground.png",
  ],
  { cwd: "../.." },
);
