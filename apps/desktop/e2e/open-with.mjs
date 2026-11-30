// 미리보기에서 원래 앱으로 넘기기를 실제 앱(배포판 exe)에서 본다 (2026.11.30).
//
//   node e2e/open-with.mjs [캡처 폴더]
//
// 머리의 「…에서 열기 ▾」: 큰 쪽에 기본 앱 그림 · 이름 · 꺾쇠로 열 앱 목록 · Esc 는 펼침만 닫는다.
// 「바로 열기」를 켜면 그 꼴의 오른쪽 메뉴 첫 항목이 「…에서 열기」가 되고 「미리보기」가 둘째로 · 설정에 남는다.
// 오른쪽 메뉴 「연결 프로그램」 하위 메뉴 · 그림이 깨진 자리의 「…에서 열기」 단추.
// 원래 앱을 실제로 띄우는 단추는 누르지 않는다 — 사용자 화면에 창이 뜬다 (사람이 본다).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright-core";

const ROOT = resolve(import.meta.dirname, "../../..");
const EXE = join(ROOT, "target", "release", "filedesk.exe");
const PORT = 9411;
const SHOTS = process.argv[2] || join(tmpdir(), "filedesk-shots");
mkdirSync(SHOTS, { recursive: true });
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

const T = join(tmpdir(), `filedesk-openwith-${process.pid}`);
rmSync(T, { recursive: true, force: true });
mkdirSync(T, { recursive: true });
writeFileSync(join(T, "메모.txt"), "원래 앱 시험\n");
writeFileSync(join(T, "명단.csv"), "이름,값\r\n사과,1\r\n");
// 그림이라고 이름만 붙인 깨진 파일 — 보기가 「표시할 수 없는 그림」과 함께 원래 앱 단추를 보인다
writeFileSync(join(T, "깨진.png"), "not a png");

const backup = existsSync(SETTINGS) ? readFileSync(SETTINGS) : null;
mkdirSync(join(SETTINGS, ".."), { recursive: true });
writeFileSync(SETTINGS, JSON.stringify({ session: { tabs: [T], active: 0 }, pinned: [] }));

const app = spawn(EXE, [], {
  env: { ...process.env, WEBVIEW2_USER_DATA_FOLDER: join(tmpdir(), "filedesk-openwith-webview"), WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PORT}` },
  stdio: "ignore",
});

let browser;
try {
  browser = await until(() => chromium.connectOverCDP(`http://127.0.0.1:${PORT}`), 20000, 300);
  if (!browser) throw new Error("앱에 붙지 못했다");
  const page = await until(() => browser.contexts()[0]?.pages()[0], 10000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const pane = page.locator("section.pane:not([hidden])").first();
  const row = (name) => pane.locator(".row", { has: page.locator(".label", { hasText: name }) }).first();
  check("폴더를 연다", await until(async () => (await pane.locator(".row .label").count()) >= 3, 10000));

  // ── 머리 단추: 머문 파일에서 미리 물어 둔 기본 앱이 열 때 이미 서 있다
  await row("메모").click();
  await sleep(900);
  const t0 = Date.now();
  await row("메모").dblclick();
  await until(() => page.locator(".viewer .cm-content").count(), 5000);
  const label = await until(async () => {
    const t = await page.locator(".ow-main .ow-label").textContent();
    return t && t !== "기본 앱으로 열기" ? t : null;
  }, 3000);
  check("머리 큰 쪽에 기본 앱 이름", label?.endsWith("에서 열기"), `${label ?? "(이름 없음)"} · ${Date.now() - t0}ms`);
  check("기본 앱 그림", (await page.locator(".ow-main img.ow-icon").count()) === 1);
  check("Ctrl+O 를 단추 풀이에 적는다", (await page.locator(".ow-main").getAttribute("title"))?.includes("Ctrl+O"));
  await page.screenshot({ path: join(SHOTS, "ow-head.png"), clip: { x: 0, y: 0, width: (await page.evaluate(() => innerWidth)), height: 140 } });

  // ── 펼침
  await page.locator(".ow-more").click();
  const apps = await until(async () => {
    const n = await page.locator(".ow-pop .ow-app:not(.ow-other)").count();
    return n > 0 ? n : null;
  }, 4000);
  check("펼침에 열 앱 목록", apps >= 1, `${apps ?? 0}개`);
  check("기본 앱이 맨 앞 · 「기본」 표", (await page.locator(".ow-pop .ow-app").first().locator(".ow-tag").textContent()) === "기본");
  check("「다른 앱 선택…」", (await page.locator(".ow-pop .ow-other").count()) === 1);
  check("첫 항목에 초점", await page.evaluate(() => document.activeElement?.classList.contains("ow-app")));
  await page.keyboard.press("ArrowDown");
  await page.screenshot({ path: join(SHOTS, "ow-pop.png") });
  await page.keyboard.press("Escape");
  check("Esc 는 펼침만 닫는다 (보기는 남는다)", (await page.locator(".ow-pop").count()) === 0 && (await page.locator(".viewer").count()) === 1);

  // ── 바로 열기
  await page.locator(".ow-more").click();
  await page.locator(".ow-direct").click();
  check("「바로 열기」 표시가 켜진다", (await page.locator(".ow-direct").getAttribute("aria-checked")) === "true");
  const saved = await until(() => {
    const s = JSON.parse(readFileSync(SETTINGS, "utf8"));
    return s.view?.directExts?.includes("txt") ? s.view.directExts : null;
  }, 4000);
  check("설정에 남는다", saved, JSON.stringify(saved));
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  check("Esc 두 번이면 목록으로", await until(async () => (await page.locator(".viewer").count()) === 0, 3000));

  // 오른쪽 메뉴 — 바로 여는 꼴은 첫 항목이 원래 앱, 둘째가 미리보기
  await row("메모").click({ button: "right" });
  await until(() => page.locator(".ctx-menu").count(), 3000);
  const items = await page.locator(".ctx-menu .ctx-item .ctx-label").allTextContents();
  check("바로 여는 꼴: 첫 항목이 「…에서 열기」", items[0]?.endsWith("에서 열기"), items.slice(0, 3).join(" | "));
  check("둘째가 「미리보기」", items[1] === "미리보기");
  await page.locator(".ctx-menu .ctx-item", { hasText: "미리보기" }).click();
  check("메뉴의 「미리보기」로는 그래도 미리보기", await until(() => page.locator(".viewer .cm-content").count(), 4000));
  // 끈다 — 다른 꼴 시험과 섞이지 않게
  await page.locator(".ow-more").click();
  await page.locator(".ow-direct").click();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await until(async () => (await page.locator(".viewer").count()) === 0, 3000);

  // ── 오른쪽 메뉴: 보통 꼴 · 연결 프로그램 하위 메뉴
  await row("명단").click();
  await sleep(700);
  await row("명단").click({ button: "right" });
  await until(() => page.locator(".ctx-menu").count(), 3000);
  const items2 = await page.locator(".ctx-menu .ctx-item .ctx-label").allTextContents();
  check("보통 꼴: 「미리보기」 다음 「…에서 열기」 (Shift+Enter)", items2[0] === "미리보기" && /에서 열기|기본 앱으로 열기/.test(items2[1] ?? ""), items2.slice(0, 3).join(" | "));
  const sub = page.locator(".ctx-menu .ctx-item", { hasText: "연결 프로그램" });
  check("「연결 프로그램」이 하위 메뉴", (await sub.getAttribute("aria-haspopup")) === "menu");
  await sub.hover();
  const subOpen = await until(() => page.locator(".ctx-menu").count().then((n) => n === 2), 2000);
  check("하위 메뉴에 앱 그림 · 「다른 앱 선택…」", subOpen && (await page.locator(".ctx-menu").nth(1).locator(".ctx-icon").count()) >= 1 && (await page.locator(".ctx-menu").nth(1).locator(".ctx-item", { hasText: "다른 앱 선택" }).count()) === 1);
  await page.screenshot({ path: join(SHOTS, "ow-ctx.png") });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");

  // ── 깨진 그림 자리의 단추
  await row("깨진").dblclick();
  check("못 그린 자리에 원래 앱 단추", await until(() => page.locator(".viewer-empty .open-out").count(), 4000));
  await page.screenshot({ path: join(SHOTS, "ow-broken.png") });
  await page.keyboard.press("Escape");

  // ── 좁은 칸: 이름을 접고 그림만
  await row("메모").click();
  await page.keyboard.press("Control+\\");
  await until(() => page.locator("section.pane:not([hidden])").count().then((c) => c === 2), 4000);
  await row("메모").dblclick();
  await until(() => page.locator(".viewer .cm-content").count(), 5000);
  const vw = (await page.locator(".viewer").boundingBox())?.width ?? 0;
  const labelShown = await page.locator(".ow-main .ow-label").isVisible();
  check("좁은 보기(700px 아래)에서는 그림만", vw >= 700 || !labelShown, `보기 ${Math.round(vw)}px · 이름 ${labelShown ? "보임" : "접힘"}`);
  const head = await page.locator(".viewer-head").boundingBox();
  const ow = await page.locator(".ow").boundingBox();
  check("단추가 머리 안에 든다", head && ow && ow.x + ow.width <= head.x + head.width + 1, `${Math.round(ow?.x + ow?.width)} ≤ ${Math.round(head?.x + head?.width)}`);
  await page.screenshot({ path: join(SHOTS, "ow-narrow.png") });

  check("페이지 오류 없음", errors.length === 0, errors.join(" / "));
} catch (e) {
  check("시험이 끝까지 돈다", false, String(e?.stack ?? e));
} finally {
  await browser?.close().catch(() => {});
  app.kill();
  await sleep(500);
  if (backup) writeFileSync(SETTINGS, backup);
  else rmSync(SETTINGS, { force: true });
  rmSync(T, { recursive: true, force: true });
  const bad = results.filter((r) => !r.ok);
  console.log(`\n${results.length - bad.length}/${results.length} 통과 · 캡처 ${SHOTS}`);
  process.exit(bad.length ? 1 : 0);
}
