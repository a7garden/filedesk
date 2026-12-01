// 즐겨찾기 독 — 칸 아래 가운데에 숨어 있다가 마우스를 대면 올라온다.
//
// 목차
//   [1] 상태 · 색 불러오기
//   [2] 끌기 — 좌우로 끌어 순서 바꾸기
//   [3] 그리기 — 입술(숨었을 때) · 선반(열렸을 때) · 색 메뉴
//
//   2026.11.11 : 왼쪽 열 맨 위 세로 목록 → 아래 독. 늘 보이는 자리를 차지하면서 「색 표시 · 이 PC」를 아래로 밀어냈고,
//                즐겨찾기를 쓰는 순간(갈 곳 고르기 · 끌어 온 파일 놓기)에만 필요한 것이었다.
//                숨었을 때도 「입술」의 눈금이 즐겨찾기 수 · 색 · 지금 연 폴더를 말해 주어, 열어 보지 않고도 거기 무엇이 있는지 안다.
//   2026.11.11 : 등록을 다듬었다 —
//                · 무엇으로 더하든(Ctrl+D · 「+」 · 끌어 놓기 · 목록 메뉴) 독이 잠깐 올라와 그 타일을 밝히고, 내려간 뒤에는 입술의 그 눈금이 잠깐 빛난다.
//                  알림 글만으로는 어디에 들어갔는지 독을 열어 봐야 알았다.
//                · 파일을 끌어 오면 타일 사이가 벌어져 끼울 자리가 생긴다 — 끝에만 붙어 다시 끌어 맞추던 일을 없앤다. 폴더 타일 위는 여전히 「그 폴더로 옮기기」다.
//                · 창 안에서 파일을 끌기 시작하면 닫힌 입술이 「여기로 가져오면 즐겨찾기」라고 말한다 — 독이 있는 줄 모르는 사람의 단서.
//   2026.11.12 : 「+ 더하기」 타일을 걷어 냈다 — 늘 자리를 차지하면서 보기에 거슬렸고, 더하는 길은 끌어 놓기와 Ctrl+D 로 충분하다.
//                끝에 붙일 자리는 파일을 끄는 동안만 마지막 타일 뒤에 벌어진다. 즐겨찾기가 하나도 없으면 끌어 놓을 자리 하나를 보인다.
//   2026.11.12 : 여는 자리를 넓혔다 — 7px 띠를 겨누어야 열려 불편했다. 이제 칸 바닥 줄 가운데 절반 어디든 마우스가 지나면 열린다.
//                바닥 줄 단추(크기 사다리 · 판 접기) 위에서는 열지 않고, 선반은 바닥 줄 위에 서서 그 단추를 가리지 않는다.
//   파일을 끌고 오면(앱 밖 · 칸에서) CSS :hover 가 오지 않는다 — App 이 끌기 위치를 보고 drag 로 알려 준다.
import { type CSSProperties, Fragment, useCallback, useEffect, useRef, useState } from "react";
import { api, type Place, type SmartFolder, type TagColor, type ViewPrefs } from "./api";
import { PIN_DROP } from "./App";
import { FolderGlyph, SmartGlyph } from "./glyphs";
import { DocGlyph } from "./shortcut";
import ContextMenu, { type CtxEntry } from "./ContextMenu";
import { TagDot } from "./TagMenu";
import { norm, packIconUrl } from "./util";

type Props = {
  /** 나눠 보기에서 독을 얹을 자리 (App 이 지금 칸의 바닥 가운데로 셈한다). 없으면 칸 영역 가운데. */
  zone?: CSSProperties;
  pinned: Place[];
  current: string;
  /** 파일을 끄는 중 — far: 창 안 어딘가 · near: 독 가까이(열어 둔다). */
  drag: "far" | "near" | null;
  /** 아이콘 설정(셸 · filedesk · 팩)을 목록과 같게 따른다. */
  view: ViewPrefs;
  /** 방금 더한 것 — 잠깐 올라와 밝힌다. */
  flash: { paths: string[]; n: number } | null;
  onUnpin: (path: string) => void;
  onMovePin: (from: number, to: number) => void;
  onGo: (path: string) => void;
  onGoNewTab: (path: string) => void;
  onOpenFile: (path: string) => void;
  /** 스마트 폴더 목록 — 즐겨찾기에 담은 스마트 폴더(Place.smart)의 이름 · 조건을 여기서 읽는다. */
  smart: SmartFolder[];
  onOpenSmart: (f: SmartFolder) => void;
  onEditSmart: (f: SmartFolder) => void;
};

/** 입술에 그리는 눈금 수 상한 — 넘으면 입술이 칸 너비를 넘보게 된다. */
const MAX_TICKS = 24;
/** 더한 뒤 독을 올려 두는 시간 · 내려간 뒤 입술 눈금을 밝혀 두는 시간(ms). 앞은 이름을 읽을 만큼, 뒤는 자리를 눈에 담을 만큼. */
const FLASH_OPEN = 1400;
const FLASH_GLOW = 1600;
/** 바닥 줄에서 이 위에 마우스가 있으면 독을 열지 않는다 — 그 단추를 누르러 가는 길이다. */
const FOOT_CONTROLS = "button, a, input, select, textarea, [role=radiogroup], [role=separator]";

export default function FavDock(props: Props) {
  const { zone, pinned, current, drag: fileDrag, view, flash, onUnpin, onMovePin, onGo, onGoNewTab, onOpenFile, smart, onOpenSmart, onEditSmart } = props;
  /** 즐겨찾기에 담은 스마트 폴더 — 지웠으면 없다. */
  const smartOf = (p: Place) => (p.smart ? smart.find((x) => x.id === p.smart) : undefined);

  // ───────── [1] 상태 · 색 ─────────

  /** 경로(norm) → 색. */
  const [colors, setColors] = useState<Map<string, TagColor>>(new Map());
  const [menu, setMenu] = useState<{ x: number; y: number; path: string } | null>(null);

  // 스마트 폴더는 자리가 아니라 색을 달 수 없다 — 열쇠 경로(smart:<id>)를 메모 저장소에 묻지 않는다
  const colorKey = pinned.filter((p) => !p.smart).map((p) => p.path).join("|");
  const loadColors = useCallback(() => {
    const paths = pinned.filter((p) => !p.smart).map((p) => p.path);
    if (!paths.length) return setColors(new Map());
    api
      .memosOf(paths)
      .then((ms) => setColors(new Map(ms.filter((m) => m.color).map((m) => [norm(m.path), m.color as TagColor]))))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorKey]);
  useEffect(() => {
    loadColors();
    window.addEventListener("fd:colors", loadColors);
    return () => window.removeEventListener("fd:colors", loadColors);
  }, [loadColors]);

  const pickColor = (path: string, c: TagColor | null) => {
    setMenu(null);
    api
      .setColor(path, c)
      .then(() => window.dispatchEvent(new CustomEvent("fd:colors")))
      .catch(() => {});
  };

  // 방금 더한 것 — open: 독을 올려 둔다 · glow: 내려간 뒤 입술 눈금만 밝힌다.
  const [fresh, setFresh] = useState<{ keys: Set<string>; phase: "open" | "glow" } | null>(null);
  useEffect(() => {
    if (!flash) return;
    const keys = new Set(flash.paths.map(norm));
    setFresh({ keys, phase: "open" });
    const t1 = window.setTimeout(() => setFresh({ keys, phase: "glow" }), FLASH_OPEN);
    const t2 = window.setTimeout(() => setFresh(null), FLASH_OPEN + FLASH_GLOW);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [flash]);

  // 마우스가 여는 자리(.dock 의 넓이 — 바닥 줄 가운데 절반)에 들어왔는가.
  // .dock 은 마우스를 받지 않아(바닥 줄 단추를 덮지 않게) :hover 가 오지 않는다 — 창 전체의 움직임을 보고 셈한다.
  // 단추를 누른 채(목록에서 고르며 끌기) 지나갈 때는 열지 않는다.
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const move = (e: MouseEvent) => {
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const inside = e.buttons === 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      // 2026.11.25 : 앱 안 보기(.viewer)와 그 옆 파일 목록(.view-strip) 위에서는 열지 않는다 — 사용자 지적. 엑셀 시트 탭 · 표 · 쪽이 칸 바닥까지 내려와 그 위를 오갈 때마다 독이 올라왔다.
      const v = inside && !(e.target as HTMLElement | null)?.closest?.(`${FOOT_CONTROLS}, .viewer, .view-strip`);
      setNear((n) => (n === v ? n : v));
    };
    const leave = () => setNear(false);
    window.addEventListener("mousemove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("mousemove", move);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);

  // ───────── [2] 끌기 ─────────

  /** 누른 항목 · 놓을 자리(그 앞). 6px 넘게 움직여야 끌기다 — 그 전에는 누르기. */
  const [drag, setDrag] = useState<{ from: number; x0: number; on: boolean; over: number | null } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    if (!drag) return;
    const move = (m: MouseEvent) => {
      setDrag((d) => {
        if (!d) return d;
        const on = d.on || Math.abs(m.clientX - d.x0) > 6;
        const el = (document.elementFromPoint(m.clientX, m.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-pin-index]");
        let over: number | null = null;
        if (el) {
          const r = el.getBoundingClientRect();
          over = Number(el.dataset.pinIndex) + (m.clientX > r.left + r.width / 2 ? 1 : 0);
        }
        return { ...d, on, over: on ? over : null };
      });
    };
    const up = () => {
      setDrag((d) => {
        if (d?.on) {
          suppressClick.current = true;
          window.setTimeout(() => (suppressClick.current = false), 0);
          if (d.over != null) onMovePin(d.from, d.over);
        }
        return null;
      });
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag != null, onMovePin]);

  // 세로 휠을 가로로 — 즐겨찾기가 선반 너비를 넘을 때. 마우스에 가로 휠이 없는 사람이 대부분이다.
  // 넘친 쪽 끝을 흐리게 — 「더 있다」를 보인다. Windows 의 가는 스크롤 막대는 마우스를 대기 전엔 잘 안 보인다.
  const shelf = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ left: false, right: false });
  useEffect(() => {
    const el = shelf.current;
    if (!el) return;
    const measure = () => {
      const left = el.scrollLeft > 1;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
    };
    const wheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
      el.removeEventListener("wheel", wheel);
    };
  }, [pinned.length]);

  // 밝힌 타일이 선반 밖(넘친 쪽)에 있으면 보이는 데까지 넘긴다
  useEffect(() => {
    if (fresh?.phase !== "open") return;
    shelf.current?.querySelector(".dock-tile.fresh")?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [fresh]);

  // ───────── [3] 그리기 ─────────

  const here = norm(current);
  /** 열어 두는 까닭 — 끌기 중 · 색 메뉴 · 끌어 온 파일 · 방금 더함. 이때는 마우스가 잠깐 벗어나도 접지 않는다. */
  const held = fileDrag === "near" || !!menu || !!drag?.on || fresh?.phase === "open";
  const over = drag?.on ? drag.over : null;
  const isFresh = (p: Place) => !!fresh && fresh.keys.has(norm(p.path));

  return (
    <div ref={root} style={zone} className={"dock" + (zone ? " zoned" : "") + (held ? " open" : "") + (near ? " near" : "") + (drag?.on ? " pin-dragging" : "") + (fileDrag ? " file-drag" : "")}>
      <div className="dock-shelf">
        <ul ref={shelf} className={(more.left ? "more-left " : "") + (more.right ? "more-right" : "") || undefined} role="toolbar" aria-label="즐겨찾기" aria-orientation="horizontal">
          {pinned.map((p, i) => {
            const ext = p.file && p.name.includes(".") ? p.name.slice(p.name.lastIndexOf(".") + 1).toLowerCase() : "";
            const isHere = !p.file && norm(p.path) === here;
            const sf = smartOf(p);
            const line = over === i ? " drop-before" : over === pinned.length && i === pinned.length - 1 ? " drop-after" : "";
            return (
              <Fragment key={p.path}>
              {/* 끼울 자리 — 파일을 끄는 동안만. 타일 위는 「그 폴더로 옮기기」라 사이를 따로 둔다 */}
              {fileDrag && <li className="dock-gap" data-drop={`${PIN_DROP}@${i}`} aria-hidden="true" title="여기에 추가" />}
              <li
                data-pin-index={i}
                className={"dock-slot" + line + (drag?.on && drag.from === i ? " pin-lifted" : "")}
                onMouseDown={(e) => {
                  if (e.button === 0 && !(e.target as HTMLElement).closest(".dock-x")) setDrag({ from: i, x0: e.clientX, on: false, over: null });
                }}
                onClickCapture={(e) => {
                  if (suppressClick.current) {
                    e.stopPropagation();
                    e.preventDefault();
                  }
                }}
              >
                <button
                  className={"dock-tile" + (isHere ? " current" : "") + (isFresh(p) && fresh?.phase === "open" ? " fresh" : "")}
                  data-drop={p.file || p.smart ? undefined : p.path}
                  title={p.smart ? (sf ? `스마트 폴더 · ${sf.q}` : "지운 스마트 폴더") : `${p.path}${p.file ? "" : "\n가운데 단추 · Ctrl: 새 탭"}`}
                  aria-current={isHere ? "page" : undefined}
                  onClick={(e) => (p.smart ? sf && onOpenSmart(sf) : p.file ? onOpenFile(p.path) : e.ctrlKey ? onGoNewTab(p.path) : onGo(p.path))}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setMenu({ x: e.clientX, y: e.clientY, path: p.path });
                  }}
                  onMouseDown={(e) => {
                    if (e.button === 1 && !p.file && !p.smart) {
                      e.preventDefault();
                      onGoNewTab(p.path);
                    }
                  }}
                >
                  <span className="dock-icon">
                    {placeIcon(p, ext, view)}
                    <TagDot color={colors.get(norm(p.path))} />
                  </span>
                  <span className="dock-name">{sf?.name ?? p.name}</span>
                </button>
                <button className="dock-x" title="즐겨찾기에서 제거" aria-label={`${sf?.name ?? p.name} 즐겨찾기에서 제거`} onClick={() => onUnpin(p.path)}>
                  ×
                </button>
              </li>
              </Fragment>
            );
          })}
          {pinned.length === 0 ? (
            <li className="dock-empty" data-drop={PIN_DROP}>
              폴더 · 파일을 여기로 끌어 놓거나 Ctrl+D
            </li>
          ) : (
            fileDrag && <li className="dock-gap end" data-drop={PIN_DROP} aria-hidden="true" title="끝에 추가" />
          )}
        </ul>
      </div>
      {/* 입술 — 숨었을 때 보이는 자리. 눈금 하나가 즐겨찾기 하나다. 읽는 값은 위 선반이 글자로 다 가지고 있어 낭독기에는 숨긴다 */}
      <div className="dock-lip" aria-hidden="true">
        {/* 2026.11.18 : 눈금만으로는 무엇인지 몰라 독이 있는 줄도 몰랐다 (UI 평가). 이름을 붙인다 */}
        <span className="dock-lip-name">즐겨찾기</span>
        {pinned.slice(0, MAX_TICKS).map((p) => {
          const c = colors.get(norm(p.path));
          const isHere = !p.file && norm(p.path) === here;
          return <span key={p.path} className={"dock-tick" + (c ? ` tag-${c}` : "") + (isHere ? " here" : "") + (isFresh(p) && fresh?.phase === "glow" ? " fresh" : "")} />;
        })}
        {pinned.length === 0 && <span className="dock-tick empty" />}
        <span className="dock-beckon">즐겨찾기에 추가</span>
      </div>
      {/* 2026.11.24 : 색 고르기 + 제거뿐이던 메뉴를 왼쪽 열 즐겨찾기와 같은 메뉴로 (열기 · 새 탭 · 경로 복사 · 옮기기 · 색 · 제거) */}
      {menu &&
        (() => {
          const i = pinned.findIndex((x) => x.path === menu.path);
          const p = pinned[i];
          if (!p) return null;
          const sf = smartOf(p);
          // 스마트 폴더는 자리가 아니다 — 열기 · 편집만 두고 새 탭 · 경로 복사 · 색은 뺀다. 지운 것이면 까닭만 (비우면 메뉴가 구분선으로 시작한다)
          const head: CtxEntry[] = p.smart
            ? sf
              ? [{ label: "열기", strong: true, run: () => onOpenSmart(sf) }, { label: "이름 · 조건 편집…", run: () => onEditSmart(sf) }]
              : [{ label: "지운 스마트 폴더", disabled: true }]
            : [
                { label: "열기", strong: true, run: () => (p.file ? onOpenFile(p.path) : onGo(p.path)) },
                ...(p.file ? [] : [{ label: "새 탭에서 열기", hint: "Ctrl+클릭", run: () => onGoNewTab(p.path) }]),
                { label: "경로 복사", run: () => void navigator.clipboard.writeText(p.path).catch(() => {}) },
                "sep",
                { colors: colors.get(norm(p.path)), pick: (c) => pickColor(p.path, c) },
              ];
          return (
            <ContextMenu
              onClose={() => setMenu(null)}
              menu={{
                x: menu.x,
                y: menu.y,
                label: sf?.name ?? p.name,
                items: [
                  ...head,
                  "sep",
                  { label: "앞으로 옮기기", disabled: i === 0, run: () => onMovePin(i, i - 1) },
                  { label: "뒤로 옮기기", disabled: i === pinned.length - 1, run: () => onMovePin(i, i + 2) },
                  "sep",
                  { label: "즐겨찾기에서 제거", run: () => onUnpin(p.path) },
                ],
              }}
            />
          );
        })()}
    </div>
  );
}

/** 타일 그림 크기. 2026.11.18 : 20 → 32. 사용자 요청 — 독은 띄워 보는 선반이라 목록보다 커도 된다. */
const DOCK_ICON = 32;

/** 타일 그림 — 목록과 같은 아이콘 설정을 따른다.
 *  셸 아이콘은 그 크기로 뽑은 그림을 받는다 (격자와 같은 `i:<크기>:` 길) — 16px 비트맵을 늘리면 흐려진다 (2026.11.11). */
function placeIcon(p: Place, ext: string, view: ViewPrefs) {
  if (p.smart) return <SmartGlyph size={DOCK_ICON} />;
  const e = { isDir: !p.file, ext, path: p.path };
  const pack = view.icons === "pack" ? packIconUrl(e) : null;
  if (pack) return <img src={pack} width={DOCK_ICON} height={DOCK_ICON} alt="" draggable={false} />;
  if (!p.file) return <FolderGlyph size={DOCK_ICON} />;
  if (view.icons !== "shell") return <DocGlyph ext={ext} path={p.path} size={DOCK_ICON} />;
  const px = Math.round(DOCK_ICON * (window.devicePixelRatio || 1));
  return <img src={`http://fdicon.localhost/${encodeURIComponent(`i:${px}:${p.path}`)}`} width={DOCK_ICON} height={DOCK_ICON} alt="" draggable={false} />;
}
