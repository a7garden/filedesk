// 위아래로 나눈 칸에서 즐겨찾기 독이 지금 칸 바닥에 서는지 실제 앱(배포판 exe)에서 본다.
//
//   node e2e/dock-split.mjs
//
// 2026.11.30 : 독이 바닥에 닿은 칸에만 얹혀, 위 칸에서는 독을 열 길이 없었다 (사용자 지적).
// 위 칸을 고르면 위 칸 바닥 줄에서 · 아래 칸을 고르면 아래 칸 바닥 줄에서 열려야 한다. 아래 칸이 엑셀 보기여도 위 칸의 입술은 보여야 한다.
// 시험 폴더는 끝나면 지운다. 앱 설정은 떠 두었다가 되돌린다.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright-core";

const ROOT = resolve(import.meta.dirname, "../../..");
const EXE = join(ROOT, "target", "release", "filedesk.exe");
const PORT = 9398;
const SETTINGS = join(process.env.APPDATA, "kr.seesun.filedesk", "settings.json");

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "통과" : "실패"}  ${name}${detail ? ` — ${detail}` : ""}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms = 5000, step = 100) {
  const end = Date.now() + ms;
  for (;;) {
    try {
      const v = await fn();
      if (v) return v;
    } catch {}
    if (Date.now() > end) return null;
    await sleep(step);
  }
}

const T = join(tmpdir(), `filedesk-docksplit-${process.pid}`);
rmSync(T, { recursive: true, force: true });
mkdirSync(T, { recursive: true });
const MAKE = join(T, "_make.py");
writeFileSync(MAKE, `
import sys
from openpyxl import Workbook
w = Workbook()
w.active["A1"] = "값"
w.save(sys.argv[1] + "/표.xlsx")
`);
execFileSync("python", ["-X", "utf8", MAKE, T]);
rmSync(MAKE);
writeFileSync(join(T, "메모.txt"), "글");

const backup = existsSync(SETTINGS) ? readFileSync(SETTINGS) : null;
mkdirSync(join(SETTINGS, ".."), { recursive: true });
writeFileSync(SETTINGS, JSON.stringify({ session: { tabs: [T, T], active: 0 }, pinned: [{ name: "시험 폴더", path: T }] }));

const app = spawn(EXE, [], {
  env: { ...process.env, WEBVIEW2_USER_DATA_FOLDER: join(tmpdir(), "filedesk-docksplit-webview"), WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PORT}` },
  stdio: "ignore",
});
let browser;
try {
  browser = await until(() => chromium.connectOverCDP(`http://127.0.0.1:${PORT}`), 20000, 300);
  if (!browser) throw new Error("앱에 붙지 못했다");
  const page = await until(() => browser.contexts()[0]?.pages()[0], 10000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const panes = page.locator("section.pane.in-split");
  check("폴더를 연다", await until(() => page.locator("section.pane:not([hidden]) .row").count().then((c) => c >= 2), 10000));

  // 둘째 탭을 칸 아래 가장자리로 끌어 위아래 두 칸
  const A = await page.locator(".panes").boundingBox();
  const t = await page.locator(".tab").last().boundingBox();
  await page.mouse.move(t.x + 20, t.y + 10);
  await page.mouse.down();
  await page.mouse.move(A.x + A.width / 2, A.y + A.height - 24, { steps: 10 });
  await until(() => page.locator(".split-drop.edge-bottom").count().then((c) => c === 1), 2000);
  await page.mouse.up();
  check("위아래 두 칸", await until(() => panes.count().then((c) => c === 2)));
  const boxes = await panes.evaluateAll((ps) => ps.map((p) => p.getBoundingClientRect().toJSON()).sort((a, b) => a.y - b.y));
  const [top, bottom] = boxes;
  check("위 칸 · 아래 칸", top && bottom && top.bottom <= bottom.y + 1, JSON.stringify(boxes.map((b) => [Math.round(b.y), Math.round(b.bottom)])));

  const dock = page.locator(".dock");
  /** 독 넓이 안 바닥 줄을 훑어 열리는지. */
  const sweep = async () => {
    const box = await dock.boundingBox();
    let opened = false;
    for (let i = 1; i < 20; i++) {
      await page.mouse.move(box.x + (box.width * i) / 20, box.y + box.height / 2);
      await sleep(40);
      if (await dock.evaluate((d) => d.classList.contains("near"))) opened = true;
    }
    await page.mouse.move(box.x + box.width / 2, box.y - 150);
    await sleep(400);
    return opened;
  };
  const dockBottom = async () => {
    const b = await dock.boundingBox();
    return Math.round(b.y + b.height);
  };

  // 위 칸을 고른다 — 목록 빈 곳을 누른다
  await page.mouse.click(top.x + top.width / 2, top.y + top.height * 0.6);
  await until(() => page.locator("section.pane.focused-pane").evaluate((p) => p.getBoundingClientRect().y < 1e9), 1000);
  const focusedTop = await page.locator("section.pane.focused-pane").evaluate((p) => Math.round(p.getBoundingClientRect().y));
  check("위 칸을 고른다", Math.abs(focusedTop - top.y) < 2, `고른 칸 위 ${focusedTop} · 위 칸 ${Math.round(top.y)}`);
  const d1 = await until(async () => {
    const v = await dockBottom();
    return Math.abs(v - top.bottom) < 2 ? v : null;
  }, 2000);
  check("위 칸이면 독이 위 칸 바닥에 선다", d1, `독 아래 ${await dockBottom()} · 위 칸 아래 ${Math.round(top.bottom)}`);
  check("위 칸 바닥 줄에서 독이 열린다", await sweep());
  // 다른 칸은 크기 사다리를 숨기고 살짝 어둡다
  const other = page.locator("section.pane.in-split:not(.focused-pane)");
  check("다른 칸의 크기 사다리는 숨는다", await until(() => other.locator(".ladder").isHidden(), 1000));
  check("지금 칸의 크기 사다리는 보인다", await page.locator("section.pane.focused-pane .ladder").isVisible());
  const veil = (sel) => page.locator(sel).evaluate((p) => getComputedStyle(p, "::after").opacity);
  check("다른 칸만 어둡게 덮는다", await until(async () => (await veil("section.pane.in-split:not(.focused-pane)")) === "1" && (await veil("section.pane.focused-pane")) === "0", 1000));

  // 아래 칸을 고른다
  await page.mouse.click(bottom.x + bottom.width / 2, bottom.y + bottom.height * 0.6);
  const d2 = await until(async () => {
    const v = await dockBottom();
    return Math.abs(v - bottom.bottom) < 2 ? v : null;
  }, 2000);
  check("아래 칸이면 독이 아래 칸 바닥에 선다", d2, `독 아래 ${await dockBottom()} · 아래 칸 아래 ${Math.round(bottom.bottom)}`);
  check("아래 칸 바닥 줄에서 독이 열린다", await sweep());

  // 아래 칸에 엑셀 보기를 열고 위 칸을 고르면 위 칸의 입술이 보인다
  await page.locator("section.pane.focused-pane .row", { has: page.locator(".label", { hasText: "표" }) }).first().dblclick();
  check("아래 칸에 엑셀 보기", await until(() => page.locator("section.pane.focused-pane .viewer").count().then((c) => c === 1), 8000));
  check("보기가 열린 칸에서는 입술을 숨긴다", await until(() => page.locator(".dock-lip").isHidden(), 2000));
  await page.mouse.click(top.x + top.width / 2, top.y + top.height * 0.6);
  check("위 칸을 고르면 위 칸 입술이 보인다", await until(() => page.locator(".dock-lip").isVisible(), 2000));
  check("그 자리에서 독이 열린다", await sweep());
  check("스크립트 오류 없음", errors.length === 0, errors.join(" | "));
} finally {
  await browser?.close().catch(() => {});
  app.kill();
  await sleep(800);
  if (backup) writeFileSync(SETTINGS, backup);
  rmSync(T, { recursive: true, force: true });
}
const bad = results.filter((r) => !r.ok);
console.log(`
${results.length - bad.length}/${results.length} 통과`);
process.exit(bad.length ? 1 : 0);
