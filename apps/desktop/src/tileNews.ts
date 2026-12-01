// 타일 폴더의 새 항목 — 사이드바 「이 PC」 타일의 배지와, 그 폴더에 들어갔을 때 칸이 새 항목을 옅게 칠하는 것.
//
// 목차
//   본 기록    — 타일 폴더마다 「마지막으로 볼 때 있던 이름」을 이 PC 에 적어 둔다 (열쇠 `fd:tileSeen:<norm 경로>`)
//   useTileNews — 타일마다 새 항목 수 (App 이 부르고 Sidebar 가 배지로 그린다) · 보는 타일 폴더는 본 것으로 적는다
//   tileSeenOf · isTileFresh — 칸이 타일 폴더에 들어갈 때 새 항목을 고른다 (Pane)
//
// 2026.12.01 : 사용자 요청 — 타일 그림 위에 마지막으로 연 뒤 새로 들어온 항목 수, 들어가면 그 항목을 강조.
//   새 항목은 만든 때가 아니라 <이름>으로 가린다 (리뷰 지적). Windows 는 이름 바꾸기 · 같은 드라이브 안 옮기기에서 만든 때를 그대로 두어,
//   보는 동안 받기 시작해 나간 뒤 끝난 다운로드와 같은 드라이브의 다른 폴더에서 옮겨 온 파일을 만든 때로는 세지 못했다.
//   이름으로 가리면 NAS 서버 시계에도 기대지 않는다. 같은 이름으로 바꿔 넣은 파일은 새 항목으로 치지 않는다.
import { useEffect, useRef, useState } from "react";
import { api, type Entry } from "./api";
import { norm } from "./util";

/** 본 기록 열쇠의 머리 — 뒤에 norm 경로. 폴더마다 열쇠를 따로 두어 두 창이 서로 다른 폴더를 적을 때 서로 덮지 않는다. */
const SEEN_KEY = "fd:tileSeen:";
/** 보이지 않는 타일을 다시 세는 · 보는 타일을 다시 적는 간격(ms). 감시는 탭 폴더에만 걸려 있어, 탭에 없는 다운로드 · 바탕화면은 이것으로 안다. */
const EVERY = 30000;
/** 바뀌었다는 알림이 몰리면 마지막 알림 뒤 이만큼 조용해진 다음 센다(ms). 받는 중인 파일은 1초에도 여러 번 바뀐다. */
const SETTLE = 1000;
/** 받는 중인 조각 · Office 잠금 파일은 새 항목으로 치지 않는다 — 받기가 끝나 제 이름으로 바뀌면 그 이름이 새로 생겨 그때 센다. */
const PARTIAL = /\.(crdownload|part|partial|download|tmp)$|^~\$/i;

// ───────── 본 기록 ─────────

function readRaw(d: string): string | null {
  try {
    return localStorage.getItem(SEEN_KEY + d);
  } catch {
    return null;
  }
}
function parseSeen(raw: string | null): Set<string> | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? new Set(v.map(String)) : null;
  } catch {
    return null;
  }
}
/** 지금 있는 이름을 본 것으로 적는다. 저장소가 막혔거나 차면 넘어간다 — 배지가 덜 맞을 뿐, 던지면 effect 밖으로 나가 화면이 통째로 내려간다. */
function writeSeen(d: string, es: Entry[]) {
  try {
    localStorage.setItem(SEEN_KEY + d, JSON.stringify(es.map((e) => e.name.toLowerCase())));
  } catch {
    /* 적지 못함 */
  }
}

/** 그 폴더를 마지막으로 볼 때 있던 이름 (소문자). 적은 적 없으면 null. */
export function tileSeenOf(dir: string): Set<string> | null {
  return parseSeen(readRaw(norm(dir)));
}

/** 마지막으로 본 뒤 새로 생긴 항목인가 — 숨김 · 받는 중인 조각은 치지 않는다 (숨김 보기를 켠 칸에서도 배지와 같게). */
export function isTileFresh(e: Entry, seen: Set<string>): boolean {
  return !(e.attrs & 0x2) && !PARTIAL.test(e.name) && !seen.has(e.name.toLowerCase());
}

// ───────── 배지 ─────────

/** 타일마다 「마지막으로 본 뒤 새로 생긴 항목 수」 (norm 경로 → 개수 · 없으면 0).
 *  tiles — 타일 폴더 경로. 설정 · 자리 목록을 읽기 전이라 아직 모르면 null (그동안 기록을 지우지 않는다).
 *  shown — 이 창의 칸들이 지금 보이는 폴더 (norm). count — 배지를 그리는가 (「이 PC」를 숨겼으면 세지 않는다).
 *  보이는 타일 폴더는 들어갈 때 · 머무는 동안 · 나올 때 본 것으로 적는다 — 열어 둔 동안 들어온 것은 이미 본 것이다.
 *  들어가기 전 기록은 칸이 그리는 중에 잡아 둔다 (Pane 「타일 폴더의 새 항목」) — 여기서 적는 것은 목록을 읽은 뒤라 늘 그보다 늦다.
 *  처음 보는 타일은 지금 있는 것을 본 것으로 적어, 켜자마자 다운로드의 수백 개가 배지로 뜨지 않게 한다. */
export function useTileNews(tiles: string[] | null, shown: string[], count: boolean): Map<string, number> {
  const [news, setNews] = useState<Map<string, number>>(new Map());
  const key = tiles ? tiles.join("|") : null;
  const shownTiles = [...new Set(shown)].filter((d) => !!tiles?.some((p) => norm(p) === d));
  const shownKey = shownTiles.join("|");
  const shownRef = useRef(shownTiles);
  shownRef.current = shownTiles;

  // 타일에서 뺀 폴더의 기록은 지운다 — 남기면 다시 타일로 더할 때 그동안 쌓인 것이 한꺼번에 새 항목이 된다
  useEffect(() => {
    if (key == null) return;
    const keep = new Set(key ? key.split("|").map((p) => SEEN_KEY + norm(p)) : []);
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k?.startsWith(SEEN_KEY) && !keep.has(k)) localStorage.removeItem(k);
      }
    } catch {
      /* 저장소를 못 읽으면 그대로 둔다 */
    }
  }, [key]);

  // 보이는 타일 폴더 — 배지를 지우고 지금 있는 것을 본 것으로 적는다. 창이 내려가 있으면 머무는 동안은 적지 않는다 (보고 있지 않다)
  useEffect(() => {
    const ds = shownKey ? shownKey.split("|") : [];
    if (!ds.length) return;
    setNews((m) => (ds.some((d) => m.get(d)) ? new Map([...m].map(([d, n]) => [d, ds.includes(d) ? 0 : n])) : m));
    const mark = () => ds.forEach((d) => void api.listDir(d, false).then((es) => writeSeen(d, es), () => {}));
    mark();
    const t = window.setInterval(() => !document.hidden && mark(), EVERY);
    return () => {
      window.clearInterval(t);
      mark();
    };
  }, [shownKey]);

  // 보이지 않는 타일 폴더를 센다 — 켤 때 · 30초마다 · 창으로 돌아올 때 · 탭에 열려 있어 바뀌었다는 알림이 올 때.
  //   폴더마다 한 번에 하나만 센다 — 세는 동안 또 불리면 끝난 뒤 한 번 더. 끊긴 NAS 가 겹겹이 쌓이지 않고, 늦게 끝난 옛 셈이 새 값을 덮지 않는다.
  useEffect(() => {
    const ps = count && key ? key.split("|") : [];
    if (!ps.length) return;
    let alive = true;
    const busy = new Set<string>();
    const again = new Set<string>();
    const put = (d: string, n: number) => setNews((m) => ((m.get(d) ?? 0) === n ? m : new Map(m).set(d, n)));
    const one = async (p: string) => {
      const d = norm(p);
      if (!alive || document.hidden || shownRef.current.includes(d)) return;
      if (busy.has(d)) return void again.add(d);
      busy.add(d);
      try {
        const before = readRaw(d);
        const es = await api.listDir(p, false);
        if (!alive || shownRef.current.includes(d)) return;
        // 읽는 동안 그 폴더에 들어갔다 나왔으면(이 창이든 다른 창이든) 기록이 바뀌었다 — 옛 기록으로 센 값은 버리고 새 기록으로 다시 센다
        if (readRaw(d) !== before) return void again.add(d);
        const seen = parseSeen(before);
        if (!seen) {
          writeSeen(d, es);
          return put(d, 0);
        }
        put(d, es.filter((e) => isTileFresh(e, seen)).length);
      } catch {
        if (alive) put(d, 0); // 없어진 폴더 · 끊긴 NAS 는 배지 없이
      } finally {
        busy.delete(d);
        if (again.delete(d)) void one(p);
      }
    };
    const all = () => ps.forEach((p) => void one(p));
    all();
    const t = window.setInterval(all, EVERY);
    const settle = new Map<string, number>();
    const onChanged = (e: Event) => {
      const d = norm(String((e as CustomEvent).detail ?? ""));
      const p = ps.find((x) => norm(x) === d);
      if (!p) return;
      window.clearTimeout(settle.get(d));
      settle.set(
        d,
        window.setTimeout(() => {
          settle.delete(d);
          void one(p);
        }, SETTLE),
      );
    };
    window.addEventListener("focus", all);
    window.addEventListener("fd:changed", onChanged);
    return () => {
      alive = false;
      window.clearInterval(t);
      settle.forEach((x) => window.clearTimeout(x));
      window.removeEventListener("focus", all);
      window.removeEventListener("fd:changed", onChanged);
    };
  }, [key, count]);

  return news;
}
