const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");

const nicknameBlock = js.match(/const RANDOM_NICKNAMES = \[([\s\S]*?)\];/);
const nicknameCount = nicknameBlock ? (nicknameBlock[1].match(/"[^"]+"/g) || []).length : 0;

const stickerBlock = js.match(/const STICKER_DEFS = \[([\s\S]*?)\n  \];/);
const stickerCount = stickerBlock ? (stickerBlock[1].match(/id:\s*"[^"]+"/g) || []).length : 0;

const checks = [
  ["FR-01/02 Max length 30", html.includes('maxlength="30"') && js.includes("MAX_NAME_LEN = 30")],
  ["FR-03 Max file size 5 MB", js.includes("5 * 1024 * 1024") && js.includes("image/webp")],
  ["FR-06 Selectable expiry options", html.includes("เมื่อออกจากกลุ่ม") && html.includes("ตลอดชีพ") && js.includes("expiryButtons")],
  ["FR-07 Canvas 1011x638", html.includes('width="1011"') && html.includes('height="638"') && js.includes("CARD_W = 1011") && js.includes("CARD_H = 638")],
  ["FR-08 Reset button", html.includes('id="resetAllBtn"') && js.includes("handleResetAll")],
  ["FR-09 3 themes & playful colors", js.includes("#FF7A45") && js.includes("#FFF4D6") && js.includes("#24304A") && js.includes("vip:") && js.includes("gamer:")],
  [`FR-10 >=20 polite nicknames (found ${nicknameCount})`, nicknameCount >= 20],
  ["FR-11 3 member levels", js.includes("newbie:") && js.includes("regular:") && js.includes("legend:")],
  [`FR-12 >=8 stickers (found ${stickerCount}) & max 5`, stickerCount >= 8 && js.includes("MAX_STICKERS = 5")],
  ["FR-13 Web Share API with fallback", js.includes("navigator.canShare") && js.includes("navigator.share")],
  ["Section 4 exact disclaimer", html.includes("บัตรนี้ทำขึ้นมาเพื่อตรวจคนเข้ากลุ่ม") && js.includes("บัตรนี้ทำขึ้นมาเพื่อตรวจคนเข้ากลุ่ม")],
  ["Section 5 Kanit/Sarabun font wait", html.includes("Kanit") && html.includes("Sarabun") && js.includes("document.fonts.ready")],
  ["Section 5 zero localStorage/server upload", !js.includes("localStorage") && !js.includes("fetch(") && !js.includes("XMLHttpRequest")],
];

let failed = false;
for (const [label, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} - ${label}`);
  if (!ok) failed = true;
}

if (failed) {
  process.exit(1);
}
console.log("\nAll requirement checks passed!");
