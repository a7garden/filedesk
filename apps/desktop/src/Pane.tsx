// 탭 하나의 화면 — 자리 머리 · 종류 거르기 · 판 접힌 목록 · 알림 줄. 나눠 보기면 칸 하나.
//
// 목차
//   [1] 읽기 — 목록 + 문서 묶음을 함께 읽어 「판 접힌 줄」을 만든다 · 폴더 변경 알림
//       2026.11.11 : 목록을 먼저 그리고 문서 묶음은 뒤에 얹는다 (묶기가 0.12초 안에 끝나면 한 번에). 큰 폴더에서 첫 줄이 묶기를 기다렸다
//   [1-1] 찾기 — 이 폴더(이름 · 메모) · 하위 폴더까지(Shift+Enter) · 모든 드라이브(Alt+Enter) · 범위 돌리기(Tab · Shift+Tab) ·
//         문서 본문까지(Ctrl+Enter 켜고 끄기, fd-core search) · 색 표시 모아 보기(왼쪽 「색 표시」) ·
//         새 파일 모아 보기(왼쪽 「새 파일」). 종류 · 색으로도 추린다
//   [1-2] 폴더 용량 — 설정 「폴더 용량 표시」를 켜면 이 폴더 목록의 하위 폴더 용량을 두 줄로 차례로 센다 (fd-core list::dir_size)
//   [2] 줄 만들기 — 문서 하나 = 한 줄(최신판), 펼치면 그 자리에 판들 · 새 판 줄
//       이름 · 판에 문제가 있는 문서는 접혀 있어도 바로 밑에 「문제 줄」(무엇이 어긋났나 + 고칠 동작). 머리의 「문제 문서 N개」는 처리함(IssueInbox)을 연다
//       2026.11.13 : 「문제 문서 N개」를 그것만 남기는 거르기 → 처리함 창. 격자 위에 모으던 문제 줄도 처리함으로 옮겼다
//       2026.11.11 : 따로 있던 「점검」 보기를 지우고 목록에 겹쳤다 — 같은 폴더를 다른 표로 두 번 그렸고, 목록과 견줄 수 없었다
//   [3] 고르기 (클릭 · Ctrl · Shift · 키보드 · 끌어서 네모로)
//       2026.11.12 : 끌어서 고르기(marquee.ts) — 빈 곳, 목록이면 줄의 이름 · 아이콘 밖에서 누르고 끈다. 이름 · 아이콘을 잡고 끌면 전처럼 앱 밖으로 끌기
//       2026.11.24 : 줄은 어느 칸을 잡든 파일 끌기. 끌어서 고르기는 목록 빈 곳 · 줄 좌우 여백에서
//       2026.11.11 : 설정 「폴더 열기」가 한 번 누르기면 폴더는 누르고 뗄 때 들어간다 (끌기 · Ctrl · Shift 는 그대로 고르기)
//   [4] 동작 (열기 · 이름 바꾸기 · 휴지통 · 복사/잘라내기/붙여넣기 · 새 폴더 · 오른쪽 메뉴 · 새 판 · 메모 · 색 표시 · 즐겨찾기)
//       색 표시는 Finder 꼬리표처럼 일곱 색 하나 — 이름 곁 점, 줄에 올리면 나오는 「색」 단추나 Alt+1~7 (Alt+0 지우기)
//       메모는 이름 바로 곁에 흐린 글로 — 누르면 그 자리에서 고친다 (Ctrl+M). 데이터는 filedesk 가 따로 둔다 (파일에 쓰지 않는다)
//       받은 것 · 보관 · 지난 판 자리는 지우기 · 이름 바꾸기 전에 알림 줄에서 한 번 묻는다
//   [5] 끌기 (앱 밖으로)
//   [6] 단축키 — 탐색기와 같게 (손에 익은 동작은 바꾸지 않는다)
//   [7] 그리기 — 목록(열 너비는 경계선을 끌어 · 보일 열은 열 머리 · 빈 곳 오른쪽 메뉴에서) 또는 격자(GridView). 메모는 길면 올려 둘 때 카드로, 고칠 때는 떠 있는 칸에서
//       2026.11.11 : 격자 보기 · 크기(Ctrl+휠) · filedesk 아이콘 · 오른쪽 메뉴에 filedesk 항목(메모 · 색 · 즐겨찾기 · 옆 칸 · 새 판)
//       2026.11.13 : 오른쪽 메뉴를 filedesk 가 그린다(ContextMenu) — 셸 메뉴는 그 「더 보기」 · Shift+오른쪽 단추 · Shift+F10
//   [8] 앱 안 보기 — md · txt · 그림은 셸에 넘기지 않고 이 칸에서 연다 (Viewer). 그동안 목록 단축키는 쉰다
//       왼쪽에 이 폴더의 파일 목록(viewStrip)을 두고 누르거나 ↑↓ 로 다른 파일을 바로 본다 (2026.11.25)
//       미리보기를 건너뛰고 원래 앱으로: Shift+Enter · Shift+두 번 누르기 · 오른쪽 메뉴 「…에서 열기」 · 「연결 프로그램」,
//       그리고 「바로 열기」로 고른 꼴(ViewPrefs.directExts)은 늘 원래 앱으로 (2026.11.30)
//   2026.11.25 : 폴더 용량 (설정 › 목록 › 폴더 용량 표시) — 크기 칸에 하위 폴더까지 더한 용량. 폴더마다 Rust 가 훑고([1-2]), 크기 정렬에도 쓴다.
//   2026.11.12 : 찾기 칸에 조건(`고친:3일 종류:문서 크기:>10MB` …)을 적어 거른다 — 칩으로 보이고 × 로 뗀다 · 「＋ 조건」.
//                범위에 「모든 드라이브」(색인)를 더했다. 조건은 「스마트 폴더로 저장」하고, 왼쪽 스마트 폴더를 누르면 여기에 모아 보인다.
import { type CSSProperties, type ReactNode, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { api, iconUrl, overlayUrl, TAG_COLORS, TAG_LABEL, today, type ColKey, type DocFile, type DocGroup, type EditionPlan, type DirSize, type Entry, type Found, type QueryResult, type QuerySpec, type Root, type SmartFolder, type SmartScope, type TagColor, type ViewPrefs } from "./api";
import { kindTable, looksLikeQuery, matches, PRESETS, removeToken, sourceLabel, tzOffset } from "./query";
import AddressBar, { type AddressHandle } from "./AddressBar";
import type { Tab } from "./App";
import EditionList, { editionKey } from "./EditionList";
import IssueInbox from "./IssueInbox";
import QueryBuilder from "./QueryBuilder";
import { Chevron, FolderGlyph } from "./glyphs";
import { isTileFresh, tileSeenOf } from "./tileNews";
import ContextMenu, { type CtxEntry, type CtxMenuState } from "./ContextMenu";
import GridView, { TILE } from "./GridView";
import SizeLadder, { LAST_STEP, STEPS, stepOf } from "./SizeLadder";
import { useMarquee } from "./marquee";
import { DocGlyph, ShortcutMark } from "./shortcut";
import TagMenu, { TagDot } from "./TagMenu";
import type { ViewTarget } from "./Viewer";
import Skeleton, { viewSkeleton } from "./Skeleton";
import { Viewer, warmFor } from "./preload";
import { appsFor, cachedApps, warmApps } from "./assoc";
import { viewKind } from "./viewable";
import {
  baseName,
  DEFAULT_COLS,
  DEFAULT_COLS_NARROW,
  errText,
  formatBytes,
  formatDate,
  formatSize,
  canThumb,
  packIconUrl,
  kindColor,
  kindLabel,
  kindOf,
  kindOrder,
  norm,
  parentOf,
  fitDate,
  pickDateFit,
  type DateFit,
  issueText,
  samePath,
  sortEntries,
  staleCount,
  splitName,
  type Sort,
  type SortKey,
} from "./util";

// 편집기 · 마크다운 묶음(수백 KB)은 처음 열 때 읽는다 — 켜는 시간에 얹지 않게. 미뤄 부르는 부품은 preload.ts 의 Viewer (2026.11.27)

/** 센 폴더 용량을 칸끼리 함께 쓰는 짧은 기억 — 폴더를 오가거나 옆 칸에서 같은 폴더를 열 때 다시 훑지 않게.
 *  오래 두지 않는다: 하위 폴더 안에서 바뀐 것은 폴더 감시로 알 수 없어, 기억이 길면 낡은 용량이 남는다. */
const DIR_SIZES = new Map<string, { s: DirSize; at: number }>();
const DIR_SIZE_TTL = 120_000;
/** 한 칸에서 동시에 훑는 폴더 수 — 많으면 같은 디스크를 두고 서로 늦춘다. */
const DIR_SIZE_LANES = 2;

type Props = {
  tab: Tab;
  /** 탭에 보일 이름 — 폴더가 아닌 모아 보기(스마트 폴더 · 색 표시 · 모든 드라이브 찾기)면 그 이름, 아니면 null (폴더 이름). */
  onTitle?: (title: string | null) => void;
  /** 보이는가 — 제 칸의 지금 탭. */
  visible: boolean;
  /** 사이드바 「이 PC」 타일 폴더인가 — 들어가면 마지막으로 본 뒤 새로 들어온 항목을 강조한다 (tileNews). */
  tileDir: boolean;
  /** 나눠 볼 때 칸 영역 안 자리(left · top · width · height). 안 나눴으면 null. */
  box: CSSProperties | null;
  /** 키보드를 받는 칸의 탭인가. */
  active: boolean;
  onFocusPane: () => void;
  showHidden: boolean;
  cols: number[];
  setCols: (cols: number[]) => void;
  /** 좁은 칸(680px 아래)의 열 너비 — util DEFAULT_COLS_NARROW. */
  colsNarrow: number[];
  setColsNarrow: (cols: number[]) => void;
  onPin: (items: { path: string; isDir: boolean }[]) => void;
  /** 스마트 폴더를 보는 중의 Ctrl+D · 「즐겨찾기에 추가」 — 그 밑 폴더가 아니라 스마트 폴더를 담는다. */
  onPinSmart: (f: SmartFolder) => void;
  view: ViewPrefs;
  setView: (f: (v: ViewPrefs) => ViewPrefs) => void;
  /** 이 칸의 보기 크기 눈금을 바꾼다 — 나눈 칸마다 따로 (App `zoomPane`). `view` 에는 이미 이 칸의 크기가 입혀 온다. */
  zoom: (f: (step: number) => number) => void;
  /** 나눠 보는 중인가 — 오른쪽 메뉴 글이 「옆 칸에서 열기」 / 「나눠서 옆에 열기」로 갈린다. */
  split: boolean;
  onOpenBeside: (path: string) => void;
  onToggleSplit: () => void;
  notice: { text: string; tone: "ok" | "warn" } | null;
  clearNotice: () => void;
  onGo: (path: string) => void;
  onBack: () => void;
  onFwd: () => void;
  onOpenTab: (path: string) => void;
};

/** 목록 한 줄. 판 줄(depth 1)은 펼친 문서 아래에 붙는다. 「새 판」 줄은 펼친 문서의 맨 아래. 「문제」 줄은 판 규칙이 어긋난 문서 바로 밑. */
/** 이 폴더 밖까지 모아 보기의 범위. all · allContent 는 모든 고정 드라이브(색인), smart 는 왼쪽 스마트 폴더. */
type DeepScope = "below" | "content" | "all" | "allContent" | "tag" | "recent" | "smart";
type Deep = {
  scope: DeepScope;
  q: string;
  color?: TagColor;
  smart?: SmartFolder;
  items: Found[] | null;
  truncated: boolean;
  scanned: number;
  /** 어느 길로 찾았나 (색인 · 그 자리 훑기 · 본문 색인) — 머리 · 바닥 줄에 적는다. */
  info?: Pick<QueryResult, "sources" | "indexedAt" | "partial">;
};
/** 찾기 칸으로 여는 범위 (색 표시 · 새 파일 · 스마트 폴더는 왼쪽에서 연다). */
type FindScope = "below" | "content" | "all" | "allContent";
const isFind = (s: DeepScope | undefined): s is FindScope => s === "below" || s === "content" || s === "all" || s === "allContent";
const isContent = (s: DeepScope | undefined) => s === "content" || s === "allContent";
const isAll = (s: DeepScope | undefined) => s === "all" || s === "allContent";
const FIND_LABEL: Record<FindScope, string> = { below: "하위 폴더까지", content: "문서 본문까지", all: "모든 드라이브", allContent: "모든 드라이브 · 문서 본문까지" };
/** 본문 글에서 찾는 말을 굵게 — 색이 아니라 굵기로 (색을 못 봐도 읽힌다). 대소문자는 가리지 않는다. 2026.11.20 */
function markTerms(text: string, terms: string[]): ReactNode {
  const ts = terms.filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!ts.length) return text;
  return text.split(new RegExp(`(${ts.join("|")})`, "gi")).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));
}
type EntryRow = { kind: "entry"; e: Entry; depth: 0 | 1; group?: DocGroup; hiddenCount?: number; where?: string; snip?: string };
type EditionRow = { kind: "edition"; group: DocGroup; source: Entry };
type IssueRow = { kind: "issue"; group: DocGroup; stack: boolean };
type Row = EntryRow | EditionRow | IssueRow;

/** 줄 아래 계획 — 새 판 내기, 또는 지난 판을 이전판으로. 여러 파일을 옮기는 일이라 먼저 보여 주고 확인을 받는다. */
type Plan = { key: string; kind: "edition"; plan: EditionPlan } | { key: string; kind: "retire"; files: string[] };

type Msg = { text: string; tone?: "warn" | "ok"; actions?: { label: string; run: () => void; primary?: boolean }[] };

/** 줄 높이 — 보통 · 촘촘 (크기 사다리 첫 칸). styles.css `.row` · `.list.dense .row` 와 같아야 한다. */
const ROW_H = 30;
const ROW_H_DENSE = 24;
const DRAG_PX = 5;

type LoadError = { kind: "missing" | "denied" | "offline" | "other"; text: string; near?: string };

/** Rust `list_err` 의 머리표를 떼어 갈래를 고른다. 머리표가 없으면 OS 문장을 그대로 보인다 (other). */
function loadError(text: string): LoadError {
  const m = /^\[(missing|denied|offline)\] /.exec(text);
  return m ? { kind: m[1] as LoadError["kind"], text: text.slice(m[0].length) } : { kind: "other", text };
}

const joinPath = (dir: string, name: string) => (dir.endsWith("\\") ? dir + name : `${dir}\\${name}`);
/** 이름을 바꾼 뒤 이만큼(ms)은 다시 읽은 목록에 옛 이름이 와도 새 이름으로 읽는다 — NAS 디렉터리 캐시(기본 10초)보다 조금 길게. */
const RENAME_HOLD = 15000;
/** 정렬 기준 — 오른쪽 메뉴 「정렬 기준」의 차례. */
const SORT_KEYS: [SortKey, string][] = [
  ["name", "이름"],
  ["modified", "수정일"],
  ["kind", "종류"],
  ["size", "크기"],
];
/** 열 머리를 누를 때의 다음 정렬 — 같은 열이면 방향만 뒤집고, 새 열이면 수정일 · 크기는 최신 · 큰 것부터(탐색기와 같다), 이름 · 종류는 가나다순.
 *  2026.11.24 : 수정일 머리를 처음 누르면 오래된 것부터 떠 「수정일로 정렬이 안 된다」로 읽혔다 (사용자 지적). */
const nextSort = (s: Sort, key: SortKey): Sort => (s.key === key ? { key, asc: !s.asc } : { key, asc: key === "name" || key === "kind" });
/** 이름 바뀐 줄 — 경로 · 이름 · 확장자만 새로. 종류 글(셸 종류 이름)은 다시 읽을 때 따라온다. */
function renamedEntry<T extends Entry>(e: T, to: string, name: string): T {
  const dot = name.lastIndexOf(".");
  return { ...e, path: to, name, ext: e.isDir ? e.ext : dot > 0 ? name.slice(dot + 1).toLowerCase() : "" };
}
const verLabel = (v: number[]) => (v.length ? `v${v.join(".")}` : "");
/** 판 수 — 꼴만 다른 파일(pptx · pdf)은 한 판으로 센다 (판 목록 창과 같은 셈). */
const editionCount = (g: DocGroup) => new Set(g.files.map(editionKey)).size;

export default function Pane(p: Props) {
  const path = p.tab.path;
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [groups, setGroups] = useState<DocGroup[]>([]);
  /** 목록을 못 읽은 까닭 — kind 는 Rust `list_err` 의 머리표. near: 없어진 폴더에서 가장 가까운, 아직 있는 위 폴더. */
  const [error, setError] = useState<LoadError | null>(null);
  const errorRef = useRef(error);
  errorRef.current = error;
  const [sort, setSort] = useState<Sort>(p.view.sort);
  /** 새 파일 · 날짜 조건 스마트 폴더가 잠깐 고친 날 순으로 바꾸기 전의 정렬. 모아 보기를 끝내면 이것으로 돌린다. */
  const sortBefore = useRef<Sort | null>(null);
  // 정렬은 앱 전체에 하나다 — 어느 탭에서 고르든 설정에 남고 열린 탭 · 새 탭 · 다시 켠 앱이 모두 따라간다.
  // 2026.11.25 : 사용자 요청 「정렬 기준이 계속 바뀐다」. 전에는 열 머리로 고른 정렬이 그 탭에서만 가서 새 탭 · 다시 켤 때마다 기본 정렬로 돌아갔다.
  // 모아 보기 중인 칸은 고친 날 순을 지키고 끝낸 뒤 돌아갈 정렬만 바꾼다.
  useEffect(() => {
    if (sortBefore.current) sortBefore.current = p.view.sort;
    else setSort(p.view.sort);
  }, [p.view.sort.key, p.view.sort.asc]);
  /** 사람이 고른 정렬 — 설정에 남긴다. 모아 보기 안에서 골랐으면 그 고름이 이기도록 돌아갈 정렬을 버린다. */
  const pickSort = (f: (s: Sort) => Sort) => {
    const next = f(sort);
    sortBefore.current = null;
    setSort(next);
    p.setView((v) => (v.sort.key === next.key && v.sort.asc === next.asc ? v : { ...v, sort: next }));
  };
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [focus, setFocus] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  /** 앱 안에서 보는 파일 ([8]). 있으면 목록 자리를 덮는다. 다른 폴더로 가면 닫는다. */
  const [viewing, setViewing] = useState<ViewTarget | null>(null);
  /** 보기를 닫아도 되는가 — 보기가 남은 글을 쓰고 답한다. 밖에서 고친 것과 겹쳐 묻는 중이면 false.
   *  2026.11.11 리뷰 : 다른 폴더로 가거나 왼쪽 「색 표시」 · 「새 파일」을 누르면 이것을 거치지 않고 닫혀, 겹친 채 고친 글이 말없이 버려졌다. */
  const viewerGuard = useRef<() => Promise<boolean>>(async () => true);
  /** 보기를 닫고 `then` 을 한다. 닫으면 안 되면(겹침을 묻는 중) 보기를 그대로 두고 아무것도 하지 않는다 — 보기가 무엇을 고를지 보인다. */
  const leaveViewer = useCallback((then?: () => void) => {
    void viewerGuard.current().then((ok) => {
      if (!ok) return;
      setViewing(null);
      then?.();
    });
  }, []);
  // 다른 폴더로 가면 닫는다. 겹침을 묻는 중이면 보기를 남긴다 (그 밑의 목록은 이미 새 폴더다).
  useEffect(() => leaveViewer(), [path, leaveViewer]);
  /** 경로(norm) → 메모 글. */
  const [memos, setMemos] = useState<Map<string, string>>(new Map());
  /** 상태 표시(SVN · OneDrive) 그림 번호 — 정규화한 경로 → 번호. 표시가 없는 항목은 없다. */
  const [overlays, setOverlays] = useState<Map<string, number>>(new Map());
  /** 메모를 고치는 중인 항목과 떠 있는 칸의 자리. */
  const [memoing, setMemoingState] = useState<string | null>(null);
  const [memoAt, setMemoAt] = useState<{ x: number; y: number; w: number } | null>(null);
  /** 긴 메모 카드 — 메모에 마우스를 올려 두면 뜬다. */
  const [memoCard, setMemoCard] = useState<{ text: string; x: number; y: number } | null>(null);
  const memoTimer = useRef(0);
  /** 열 머리 오른쪽 단추 메뉴. */
  const [colMenu, setColMenu] = useState<{ x: number; y: number } | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  /** 격자 한 줄의 칸 수 — 위 · 아래 화살표가 이만큼 움직인다. */
  const gridCols = useRef(1);
  const isGrid = p.view.mode === "grid";
  const rowH = p.view.dense ? ROW_H_DENSE : ROW_H;
  const [msg, setMsg] = useState<Msg | null>(null);
  /** 판을 접어 보는가 (기본). 끄면 파일을 다 보인다 — Ctrl+Shift+D. */
  const [fold, setFold] = useState(p.view.foldStart);
  useEffect(() => setFold(p.view.foldStart), [p.view.foldStart]);
  /** 문제 있는 문서만 보기 (머리의 「문제 N문서」). */
  /** 문제 문서 처리함이 열려 있나. */
  const [inbox, setInbox] = useState(false);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [plan, setPlan] = useState<Plan | null>(null);
  const [filter, setFilter] = useState("");
  const filterRef = useRef<HTMLInputElement>(null);
  /** 경로(norm) → 색 표시. */
  const [colors, setColors] = useState<Map<string, TagColor>>(new Map());
  /** 색 고르기 창 — 줄의 「색」 단추나 Alt 없이 연 경우. */
  const [tagMenu, setTagMenu] = useState<{ x: number; y: number; paths: string[] } | null>(null);
  /** 판 목록 창 — 판 눈금을 누르거나 메뉴 「판 목록 보기」. 문서 묶음 키로 들고, 그릴 때 지금 묶음에서 찾는다 (판이 옮겨지면 따라 바뀐다). */
  const [edList, setEdList] = useState<{ x: number; y: number; key: string } | null>(null);
  /** 열린 오른쪽 메뉴 (ContextMenu). */
  const [ctx, setCtx] = useState<CtxMenuState | null>(null);
  const closeCtx = useCallback(() => setCtx(null), []);
  /** 종류 · 색 거르기. */
  const [kind, setKind] = useState<string | null>(null);
  const [colorOnly, setColorOnly] = useState<TagColor | null>(null);
  /** 아래 폴더까지 찾기. 켜져 있으면 목록 대신 찾은 것을 보인다. */
  /** 이 폴더 밖까지 모아 보기 — 하위 폴더까지(below) · 문서 본문까지(content) · 색 표시(tag, 모든 폴더) · 새 파일(recent, 다운로드 · 바탕화면). */
  const [deep, setDeep] = useState<Deep | null>(null);
  /** 찾기에서 뺀 확장자(설정 `findSkip`)를 이번 찾기에만 다시 보인다 — 바닥 줄 단추. 찾기를 끝내면 다시 뺀다. */
  const [skipOff, setSkipOff] = useState(false);
  useEffect(() => {
    if (!deep) setSkipOff(false);
  }, [deep]);
  /** 방금 펼친 문서 — 그 판 줄만 나타나는 움직임을 준다 (스크롤로 다시 그려지는 줄은 움직이지 않게). */
  const [justOpened, setJustOpened] = useState<{ key: string; at: number } | null>(null);
  /** 읽기 차례 — 늦게 온 앞선 읽기가 새 폴더 목록을 덮지 않게. */
  const loadSeq = useRef(0);
  /** entries 가 어느 폴더의 목록인가 — 폴더를 막 옮긴 그림에는 앞 폴더 목록이 아직 남아 있다 (타일 폴더의 새 항목). */
  const listedFor = useRef<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  /** 너비를 끄는 열 — 그 열의 경계선을 진하게 둔다 (styles.css `.pane[data-resizing]`). */
  const [resizing, setResizing] = useState<number | null>(null);
  // 목록 스크롤바 너비를 --sbw 로 둔다 — 열 머리 · 열 경계선은 스크롤 영역 밖이라 이만큼 오른쪽을 비워야 줄 칸과 맞는다.
  useEffect(() => {
    const el = scrollRef.current;
    const sec = sectionRef.current;
    if (!el || !sec) return;
    const set = () => sec.style.setProperty("--sbw", `${el.offsetWidth - el.clientWidth}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const addrRef = useRef<AddressHandle>(null);
  const pendingFocus = useRef<{ path: string; rename?: boolean } | null>(null);
  const prevPath = useRef<string | null>(null);

  const say = useCallback((text: string, tone?: Msg["tone"]) => setMsg({ text, tone }), []);

  /** 메모 칸을 연다 — 그 줄(격자면 칸)의 이름 자리 아래에 뜬다. 닫으려면 null. */
  const setMemoing = useCallback((fp: string | null) => {
    setMemoCard(null);
    if (fp == null) {
      setMemoingState(null);
      setMemoAt(null);
      return;
    }
    const el = sectionRef.current?.querySelector<HTMLElement>(`[data-path="${CSS.escape(fp)}"]`);
    const anchor = el?.querySelector<HTMLElement>(".cell.name, .tile-name") ?? el;
    const r = anchor?.getBoundingClientRect();
    setMemoAt(r ? { x: r.left, y: r.bottom + 2, w: Math.max(260, Math.min(420, r.width)) } : { x: 240, y: 160, w: 360 });
    setMemoingState(fp);
  }, []);

  /** 메모에 마우스를 올려 두면 — 잘렸거나 여러 줄이면 카드로 다 보인다. */
  const memoHover = (ev: React.MouseEvent<HTMLElement>, text: string) => {
    const el = ev.currentTarget;
    window.clearTimeout(memoTimer.current);
    memoTimer.current = window.setTimeout(() => {
      if (el.scrollWidth <= el.clientWidth + 1 && !text.includes("\n")) return;
      const r = el.getBoundingClientRect();
      setMemoCard({ text, x: Math.min(r.left, window.innerWidth - 380), y: r.bottom + 6 });
    }, 350);
  };
  // 격자 칸 이름 펼치기 — 두 줄에서 잘린 칸에만 `peek` 를 단다. 잘리지 않은 칸까지 펼치면 그림자만 깜박인다.
  //   상태 대신 DOM 클래스로 한다 — 마우스가 지날 때마다 Pane 전체를 다시 그리지 않게.
  const namePeekOn = (ev: React.MouseEvent<HTMLElement>) => {
    const label = ev.currentTarget.querySelector<HTMLElement>(".tile-label");
    if (label && label.scrollHeight > label.clientHeight + 1) ev.currentTarget.classList.add("peek");
  };
  const namePeekOff = (ev: React.MouseEvent<HTMLElement>) => ev.currentTarget.classList.remove("peek");
  const memoLeave = () => {
    window.clearTimeout(memoTimer.current);
    setMemoCard(null);
  };
  const report = useCallback((e: unknown) => setMsg({ text: errText(e), tone: "warn" }), []);

  // 알림은 할 일(단추)이 없으면 잠시 뒤 사라진다.
  useEffect(() => {
    if (!msg || msg.actions?.length) return;
    const t = window.setTimeout(() => setMsg(null), 5000);
    return () => window.clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    if (p.notice) {
      setMsg({ text: p.notice.text, tone: p.notice.tone });
      p.clearNotice();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.notice]);

  // ───────── [1] 읽기 ─────────

  const applyNotes = useCallback((notes: { path: string; text: string; color?: TagColor }[]) => {
    setMemos(new Map(notes.filter((m) => m.text).map((m) => [norm(m.path), m.text])));
    setColors(new Map(notes.filter((m) => m.color).map((m) => [norm(m.path), m.color as TagColor])));
  }, []);

  /** 이 칸에서 바꾼 이름 — 잠시 동안 다시 읽은 목록에 덧입힌다 ([4] commitRename). */
  const renamedRef = useRef<{ from: string; to: string; name: string; at: number }[]>([]);
  /** 바꾼 이름을 목록에 입힌다 — 옛 이름이 있고 새 이름이 없을 때만 (캐시가 풀린 뒤의 목록은 손대지 않는다). */
  const withRenames = useCallback(<T extends Entry>(list: T[]): T[] => {
    const now = Date.now();
    renamedRef.current = renamedRef.current.filter((r) => now - r.at < RENAME_HOLD);
    let out = list;
    for (const r of renamedRef.current) {
      if (!out.some((e) => samePath(e.path, r.from)) || out.some((e) => samePath(e.path, r.to))) continue;
      out = out.map((e) => (samePath(e.path, r.from) ? renamedEntry(e, r.to, r.name) : e));
    }
    return out;
  }, []);

  const load = useCallback(
    async (keepSel: boolean) => {
      const seq = ++loadSeq.current;
      try {
        const listP = api.listDir(path, p.showHidden);
        // 판 관리를 끄면 문서 묶음을 읽지 않는다 — 묶음이 비면 판 줄 · 문제 줄 · 판 메뉴가 모두 빠지고 파일마다 한 줄이 된다.
        const docsP = p.view.editions ? api.docGroups(path).catch(() => [] as DocGroup[]) : Promise.resolve([] as DocGroup[]);
        const restP = Promise.all([docsP, api.memosIn(path).catch(() => [])]);
        const list = withRenames(await listP);
        if (seq !== loadSeq.current) return;
        // 묶음이 곧 오면 한 번에 그린다 — 따로 그리면 줄이 한 번 접히며 움직인다. 늦으면 목록부터 (큰 폴더).
        const quick = await Promise.race([restP, new Promise<null>((r) => window.setTimeout(() => r(null), 120))]);
        if (seq !== loadSeq.current) return;
        listedFor.current = path;
        setEntries(list);
        if (quick) {
          setGroups(quick[0]);
          applyNotes(quick[1]);
        } else
          restP.then(([docs, notes]) => {
            if (seq !== loadSeq.current) return;
            setGroups(docs);
            applyNotes(notes);
          });
        setError(null);
        const pf = pendingFocus.current;
        const hit = pf && list.find((e) => samePath(e.path, pf.path));
        if (hit) {
          pendingFocus.current = null;
          setSel(new Set([hit.path]));
          setFocus(hit.path);
          setAnchor(hit.path);
          if (pf.rename) setRenaming(hit.path);
        } else if (keepSel) {
          const have = new Set(list.map((e) => e.path));
          setSel((s) => new Set([...s].filter((x) => have.has(x))));
        }
      } catch (e) {
        if (seq !== loadSeq.current) return;
        listedFor.current = path;
        setEntries([]);
        setGroups([]);
        const err = loadError(errText(e));
        setError(err);
        // 폴더가 없어졌으면 갈 곳을 찾아 둔다 — 「바탕화면으로 가기」처럼 이름을 단추에 적는다.
        if (err.kind === "missing")
          api
            .nearestDir(path)
            .then((near) => seq === loadSeq.current && near && setError({ ...err, near }))
            .catch(() => {});
      }
    },
    [path, p.showHidden, p.view.editions, applyNotes, withRenames],
  );

  // 상태 표시는 목록을 그린 뒤 따로 묻는다 — 표시 처리기(TortoiseSVN 등)가 느려도 목록은 바로 뜨게.
  //   바로가기(.lnk · .url)는 뺀다 — 셸이 화살표 표시를 함께 주는데 ShortcutMark 가 이미 그린다.
  //   아주 큰 폴더는 묻지 않는다 — 파일마다 처리기를 부르므로 수만 개면 몇 초씩 걸린다.
  //   2026.11.18 리뷰 지적 : 파일이 자꾸 바뀌는 폴더(빌드 중인 작업 사본)에서 다시 읽을 때마다 새로 물어, 처리기 호출이 여럿 겹쳤다.
  //   그래서 잠깐 모았다가 묻고, 앞의 물음이 끝나지 않았으면 가장 마지막 것 하나만 줄 세운다.
  // 한글 · 파워포인트 파일에 잠시 머물면 그 보기를 미리 데운다 — 한글 엔진은 처음 부를 때 1초 남짓 걸린다 (preload.ts · 2026.11.26).
  //   화살표로 훑고 지나가는 줄까지 데우지 않게 잠깐 머문 뒤에만.
  useEffect(() => {
    const ext = focus?.split(".").pop();
    if (!ext || !/^(hwpx?|pptx)$/i.test(ext)) return;
    const t = window.setTimeout(() => warmFor(ext), 350);
    return () => window.clearTimeout(t);
  }, [focus]);
  // 연결 프로그램 목록도 머문 파일에서 미리 묻는다 — 미리보기 머리의 「Excel에서 열기」 · 오른쪽 메뉴가 기다리지 않게 (2026.11.30)
  useEffect(() => {
    const f = focus?.split("\\").pop() ?? "";
    const dot = f.lastIndexOf(".");
    if (dot <= 0) return;
    const t = window.setTimeout(() => warmApps(f.slice(dot + 1)), 350);
    return () => window.clearTimeout(t);
  }, [focus]);

  const ovBusy = useRef(false);
  const ovNext = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!p.view.overlays || !entries || entries.length === 0 || entries.length > 5000) {
      setOverlays((m) => (m.size ? new Map() : m));
      return;
    }
    const list = entries.filter((e) => e.ext !== "lnk" && e.ext !== "url");
    let live = true;
    const ask = () => {
      ovBusy.current = true;
      api
        .overlays(
          path,
          list.map((e) => e.name),
        )
        .then((idx) => {
          if (!live) return;
          const m = new Map<string, number>();
          idx.forEach((v, i) => v > 0 && m.set(norm(list[i].path), v));
          setOverlays(m);
        })
        .catch(() => {})
        .finally(() => {
          ovBusy.current = false;
          const next = ovNext.current;
          ovNext.current = null;
          next?.();
        });
    };
    const t = window.setTimeout(() => (ovBusy.current ? (ovNext.current = ask) : ask()), 200);
    return () => {
      live = false;
      window.clearTimeout(t);
      if (ovNext.current === ask) ovNext.current = null;
    };
  }, [entries, path, p.view.overlays]);

  /** 아이콘 위에 상태 표시를 겹친다. 표시가 없으면 아이콘 그대로. */
  const withOverlay = (e: Entry, px: number, icon: ReactNode) => {
    const ov = overlays.get(norm(e.path));
    if (!ov) return icon;
    return (
      <span className="ovl-wrap" style={{ width: px, height: px }}>
        {icon}
        <img className="ovl" src={overlayUrl(ov, px)} width={px} height={px} alt="" draggable={false} />
      </span>
    );
  };

  useEffect(() => {
    const prev = prevPath.current;
    prevPath.current = path;
    const up = prev ? parentOf(prev) : null;
    if (prev && up && samePath(up, path)) pendingFocus.current = { path: prev };
    setSel(new Set());
    setFocus(null);
    setAnchor(null);
    setRenaming(null);
    setMemoing(null);
    setMsg(null);
    setFilter("");
    setDeep(null);
    setKind(null);
    setColorOnly(null);
    setInbox(false);
    setOpen(new Set());
    setPlan(null);
    setEntries(null);
    scrollRef.current?.scrollTo(0, 0);
    load(false);
  }, [path, load]);

  // 타일 폴더의 새 항목 — 마지막으로 본 뒤 새로 들어온 것을 들어가 있는 동안 옅게 칠한다 (tileNews · styles.css `.row.is-new`).
  //   본 기록은 그리는 중에 잡는다 — 그리고 난 뒤에는 App 의 useTileNews 가 「지금 보는 폴더」를 본 것으로 고쳐 적는다.
  //   칸이 보이게 될 때(탭 돌리기)도 새로 잡는다 — 숨어 있는 동안 들어온 것은 배지로 셌고 아직 안 본 것이다.
  //   칠할 것은 들어온 뒤 처음 읽은 목록에서 한 번만 고른다 — 보는 동안 생긴 것 · 내가 이름을 바꾸거나 새로 만든 것까지 칠하지 않게.
  const seenBase = useMemo(() => (p.visible && p.tileDir ? tileSeenOf(path) : null), [path, p.visible, p.tileDir]);
  const [arrived, setArrived] = useState<{ base: Set<string>; paths: Set<string> } | null>(null);
  useEffect(() => {
    if (!seenBase || !entries || listedFor.current !== path) return;
    setArrived((a) => (a?.base === seenBase ? a : { base: seenBase, paths: new Set(entries.filter((e) => isTileFresh(e, seenBase)).map((e) => e.path)) }));
  }, [entries, seenBase, path]);
  const isNew = (e: Entry) => !!seenBase && arrived?.base === seenBase && arrived.paths.has(e.path);

  useEffect(() => {
    let timer = 0;
    const on = (e: Event) => {
      const changed = (e as CustomEvent<string>).detail;
      // 이 폴더 · 그 이전판이 바뀌면 다시 읽는다 (판 수가 바뀐다).
      // 못 읽은 채면 위 폴더가 바뀔 때도 다시 본다 — 탐색기에서 이름을 되돌리면 그 자리에서 살아난다.
      //   감시는 살아 있는 가장 가까운 위 폴더에 걸려 있다 (App · watch_dirs) — 그 사이 어느 위 폴더가 바뀌어도 본다.
      const back = errorRef.current != null && norm(path).startsWith(norm(changed).replace(/\\+$/, "") + "\\");
      if (!back && !samePath(changed, path) && !samePath(parentOf(changed) ?? "", path)) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => load(true), 150);
    };
    // 왼쪽 목록에서 색을 바꾸면 색만 다시 읽는다.
    const recolor = () => api.memosIn(path).then(applyNotes).catch(() => {});
    window.addEventListener("fd:changed", on);
    window.addEventListener("fd:colors", recolor);
    return () => {
      window.removeEventListener("fd:changed", on);
      window.removeEventListener("fd:colors", recolor);
      window.clearTimeout(timer);
    };
  }, [path, load, applyNotes]);

  // 못 읽게 되거나 되살아나면 감시 자리를 다시 건다 — 없는 폴더는 위 폴더를 봐야 되살아나는 것을 안다 (App 「폴더 감시」).
  const hadError = useRef(false);
  useEffect(() => {
    const now = error != null;
    if (now === hadError.current) return;
    hadError.current = now;
    window.dispatchEvent(new Event("fd:rewatch"));
  }, [error]);

  // 못 읽은 채로 창에 돌아오면 다시 본다 — 탐색기에서 고치거나 NAS 를 다시 이은 뒤 단추를 누르지 않아도 되게.
  useEffect(() => {
    if (!error) return;
    const again = () => load(false);
    window.addEventListener("focus", again);
    return () => window.removeEventListener("focus", again);
  }, [error, load]);

  // ───────── [1-1] 찾기 ─────────

  /** 찾기 칸 글을 풀어 둔 조건 — 조건(`열쇠:값` · `-뺄말`)이 있을 때만 Rust 에 묻는다. 늦게 온 답은 버린다. */
  const [spec, setSpec] = useState<QuerySpec | null>(null);
  const specSeq = useRef(0);
  /** 「＋ 조건」 메뉴가 열렸는가. */
  const [presetOpen, setPresetOpen] = useState(false);
  /** 「조건」 옆판이 열렸는가 — 열 때의 찾기 칸 글을 쥔다 (취소하면 그리로 되돌린다). */
  const [qbFrom, setQbFrom] = useState<string | null>(null);
  const kinds = useMemo(() => kindTable(p.view.kinds), [p.view.kinds]);
  useEffect(() => {
    const seq = ++specSeq.current;
    const text = filter.trim();
    if (!text || !looksLikeQuery(text)) return setSpec(null);
    api
      .parseQuery(text, kinds, tzOffset())
      .then((s) => seq === specSeq.current && setSpec(s))
      .catch(() => seq === specSeq.current && setSpec(null));
  }, [filter, kinds]);

  /** 이 폴더 밖까지 찾기 (하위 폴더 · 모든 드라이브 · 문서 본문). 글자를 고치면 잠깐 기다렸다 다시 찾는다 (앞선 그 자리 훑기는 Rust 쪽에서 멈춘다).
   *  2026.11.12 : searchDir → queryFiles. 조건만 적어도 찾고, 모든 드라이브는 색인에서 찾는다. */
  const deepQ = deep?.q;
  const deepScope = deep?.scope;
  useEffect(() => {
    if (deepQ == null || !isFind(deepScope)) return;
    const q = filter.trim();
    if (!q) return setDeep(null);
    const scope = deepScope;
    const t = window.setTimeout(() => {
      setDeep((d) => (d ? { ...d, q, items: d.q === q ? d.items : null } : d));
      api
        .queryFiles({
          scope: isAll(scope) ? { all: true, roots: [] } : { all: false, roots: [{ path, recursive: true }] },
          text: q,
          kinds,
          showHidden: p.showHidden,
          content: isContent(scope),
          tzOffsetMin: tzOffset(),
          limit: 2000,
        })
        .then(
          (r) =>
            !r.cancelled &&
            setDeep((d) => (d && d.q === q && d.scope === scope ? { scope, q, items: r.items, truncated: r.truncated, scanned: r.scanned, info: r } : d)),
        )
        .catch(report);
    }, deepQ === q ? 0 : 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepQ != null, deepScope, filter, path, p.showHidden, kinds]);

  const startDeep = (scope: FindScope = "below") => {
    const q = filter.trim();
    if (q) setDeep({ scope, q, items: null, truncated: false, scanned: 0 });
  };
  /** 「문서 본문까지」를 켜고 끈다 — 지금 범위(하위 폴더 · 모든 드라이브)는 그대로. 이 폴더에서 켜면 하위 폴더까지. */
  const toggleContent = () => {
    const s = deep?.scope;
    startDeep(s === "all" ? "allContent" : s === "allContent" ? "all" : s === "content" ? "below" : "content");
  };
  /** 범위를 한 칸씩 돌린다 — 이 폴더 → 하위 폴더까지 → 모든 드라이브 → 이 폴더 (Tab · Shift+Tab). 「문서 본문까지」는 켠 채로 따라간다.
   *  2026.11.13 : 사용자 요청. Shift · Ctrl · Alt+Enter 는 범위를 「고르는」 키라 넓혔다 좁혔다 오가려면 손이 셋을 외워야 했다.
   *  찾는 말이 있고 찾기 중일 때만 돈다(canCycle) — 색 표시 · 새 파일 · 스마트 폴더 모아 보기에는 범위가 없고, 그때 Tab 은 본래 일을 한다. */
  const canCycle = () => !!filter.trim() && (!deep || isFind(deep.scope));
  const cycleScope = (dir: 1 | -1) => {
    const ring = ["here", "below", "all"] as const;
    const at = !deep ? 0 : isAll(deep.scope) ? 2 : 1;
    const next = ring[(at + dir + ring.length) % ring.length];
    const content = isContent(deep?.scope);
    if (next === "here") setDeep(null); // 이 폴더에는 본문 찾기가 없다 — 본문은 하위 폴더 이상에서만 켠다
    else startDeep(next === "all" ? (content ? "allContent" : "all") : content ? "content" : "below");
  };

  /** 지금 찾기 칸 · 범위를 스마트 폴더 꼴로 — 「스마트 폴더로 저장」. */
  const scopeHere = (): SmartScope =>
    isAll(deep?.scope) ? { kind: "all" } : { kind: "roots", roots: [{ path, recursive: deep?.scope === "below" || deep?.scope === "content" }] };
  const saveSmart = () => window.dispatchEvent(new CustomEvent("fd:smart-new", { detail: { q: filter.trim(), scope: scopeHere() } }));

  /** 모아 보기(스마트 폴더 · 색 표시 · 새 파일)를 열 때 앞 폴더에서 걸어 둔 종류 · 색 거르기를 푼다.
   *  2026.11.25 : 「문서」나 「파랑」을 걸어 둔 채 빨강 표시 · 스마트 폴더를 열면 결과가 비거나 일부만 보였다 — 거르기 칩은 결과에 그 종류 · 색이 없으면 서지 않아 왜 비었는지도 안 보였다. */
  const clearPicks = () => {
    setKind(null);
    setColorOnly(null);
  };
  /** 스마트 폴더 모아 보기 — 왼쪽에서 누르면 지금 칸에 띄운다. 고친 날 조건이 있으면 최근 것부터. */
  const showSmart = useCallback(
    (folder: SmartFolder, scope: { all: boolean; roots: Root[] }) => {
      setDeep({ scope: "smart", q: folder.name, smart: folder, items: null, truncated: false, scanned: 0 });
      clearPicks();
      if (/(^|\s)(수정|수정일|고친|고친날|날짜|modified|date):/i.test(folder.q))
        setSort((s) => {
          if (!sortBefore.current) sortBefore.current = s;
          return { key: "modified", asc: false };
        });
      api
        .queryFiles({ scope, text: folder.q, kinds: kindTable(p.view.kinds), showHidden: p.showHidden, content: false, tzOffsetMin: tzOffset(), limit: 5000 })
        .then((r) => setDeep((d) => (d?.scope === "smart" && d.smart?.id === folder.id ? { ...d, items: r.items, truncated: r.truncated, scanned: r.scanned, info: r } : d)))
        .catch(report);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [p.view.kinds, p.showHidden],
  );

  /** 색 표시 모아 보기 — 왼쪽 「색」 · 명령 팔레트가 지금 칸에 띄운다. 폴더와 상관없이 모든 자리에서. */
  const showTagged = useCallback(
    (color: TagColor) => {
      setDeep({ scope: "tag", q: TAG_LABEL[color], color, items: null, truncated: false, scanned: 0 });
      clearPicks();
      api
        .tagged(color)
        .then((items) => setDeep((d) => (d?.scope === "tag" && d.color === color ? { ...d, items } : d)))
        .catch(report);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  /** 새 파일 모아 보기 — 왼쪽 「새 파일」이 지금 칸에 띄운다. 기록이라 최근 것부터 보이게 정렬을 고친 날 내림으로 바꾸고, 끝내면 원래 정렬로 돌린다. */
  const showRecent = useCallback(
    (dirs: string[], days: number) => {
      setDeep({ scope: "recent", q: `최근 ${days}일`, items: null, truncated: false, scanned: 0 });
      clearPicks();
      setSort((s) => {
        if (!sortBefore.current) sortBefore.current = s;
        return { key: "modified", asc: false };
      });
      api
        .recentFiles(dirs, days)
        .then((items) => setDeep((d) => (d?.scope === "recent" ? { ...d, items } : d)))
        .catch(report);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => {
    if (deep?.scope === "recent" || deep?.scope === "smart" || !sortBefore.current) return;
    setSort(sortBefore.current);
    sortBefore.current = null;
  }, [deep?.scope]);
  useEffect(() => {
    if (!p.active) return;
    const on = (ev: Event) => leaveViewer(() => showTagged((ev as CustomEvent<TagColor>).detail));
    const recent = (ev: Event) =>
      leaveViewer(() => {
        const { dirs, days } = (ev as CustomEvent<{ dirs: string[]; days: number }>).detail;
        showRecent(dirs, days);
      });
    // 명령 팔레트의 「찾기」 — 찾는 말을 칸에 넣고 그 범위로 찾는다
    const find = (ev: Event) =>
      leaveViewer(() => {
        const { q, scope } = (ev as CustomEvent<{ q: string; scope: FindScope }>).detail;
        setFilter(q);
        setDeep({ scope, q, items: null, truncated: false, scanned: 0 });
      });
    // 왼쪽 · 명령 팔레트의 스마트 폴더
    const smart = (ev: Event) =>
      leaveViewer(() => {
        const { folder, scope } = (ev as CustomEvent<{ folder: SmartFolder; scope: { all: boolean; roots: Root[] } }>).detail;
        setFilter("");
        showSmart(folder, scope);
      });
    window.addEventListener("fd:tagged", on);
    window.addEventListener("fd:recent", recent);
    window.addEventListener("fd:search", find);
    window.addEventListener("fd:smart", smart);
    return () => {
      window.removeEventListener("fd:tagged", on);
      window.removeEventListener("fd:recent", recent);
      window.removeEventListener("fd:search", find);
      window.removeEventListener("fd:smart", smart);
    };
  }, [p.active, showTagged, showRecent, showSmart]);

  /** 찾은 것의 메모 — 이 폴더 밖이라 목록 메모(memos)에 없다. */
  const deepMemos = useMemo(() => new Map((deep?.items ?? []).filter((f) => f.memo).map((f) => [norm(f.path), f.memo as string])), [deep]);
  const memoOf = (fp: string) => memos.get(norm(fp)) ?? deepMemos.get(norm(fp));
  /** 찾은 것의 색 표시 — 이 폴더 밖이라 목록 색(colors)에 없다. 결과가 오면 한 번에 묻는다 (색 표시 모아 보기는 그 색 하나).
   *  2026.11.25 : 하위 폴더 · 스마트 폴더 · 모든 드라이브 결과에서 색 점이 빠지고, 색 거르기 칩이 안 서거나 눌러도 비었고,
   *    결과 안에서 적은 `색:빨강` 조건이 늘 비었다 — 색을 이 폴더 목록(colors)에서만 찾았다. */
  const [deepColors, setDeepColors] = useState<Map<string, TagColor>>(new Map());
  const deepItems = deep?.items;
  const deepColor = deep?.scope === "tag" ? deep.color : undefined;
  useEffect(() => {
    if (!deepItems?.length) return setDeepColors(new Map());
    if (deepColor) return setDeepColors(new Map(deepItems.map((f) => [norm(f.path), deepColor])));
    let alive = true;
    api
      .memosOf(deepItems.map((f) => f.path))
      .then((ms) => alive && setDeepColors(new Map(ms.filter((m) => m.color).map((m) => [norm(m.path), m.color as TagColor]))))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [deepItems, deepColor]);
  const colorOf = (fp: string) => colors.get(norm(fp)) ?? deepColors.get(norm(fp));

  // ───────── [1-2] 폴더 용량 ─────────

  /** 보이는 폴더의 용량 (설정 「폴더 용량 표시」) — 경로 → 센 값. 목록이 오면 두 줄로 차례로 센다.
   *  폴더를 떠나거나 설정을 끄면 남은 세기를 멈춘다 (큰 폴더 · NAS 는 몇 분 걸려 디스크 · 네트워크를 붙잡는다). */
  const [dirSizes, setDirSizes] = useState<Map<string, DirSize>>(new Map());
  //   이 폴더 목록에서만 센다 — 찾기 · 모아 보기 결과의 폴더는 여러 드라이브에 흩어져 있고(C:\Windows 같은 큰 폴더도 걸린다) 수백 개라 다 훑으면 디스크를 오래 붙잡는다.
  //   크기 열을 숨겼으면(격자 보기는 늘 보인다) 세지 않는다.
  const sizeOn = p.view.folderSize && !deep && (isGrid || !p.view.hiddenCols.includes("size"));
  const sizeKey = sizeOn ? (entries ?? []).filter((e) => e.isDir).map((e) => e.path).join("|") : "";
  useEffect(() => {
    if (!sizeKey) return setDirSizes(new Map());
    const now = Date.now();
    const have = new Map<string, DirSize>();
    const todo: string[] = [];
    for (const d of sizeKey.split("|")) {
      const c = DIR_SIZES.get(norm(d));
      if (c && now - c.at < DIR_SIZE_TTL) have.set(norm(d), c.s);
      else todo.push(d);
    }
    setDirSizes(have);
    if (!todo.length) return;
    const token = Math.floor(Math.random() * 2 ** 52);
    let alive = true;
    const lane = async () => {
      while (alive && todo.length) {
        const d = todo.shift()!;
        try {
          const s = await api.dirSize(d, token);
          if (!alive || s.stopped) return;
          DIR_SIZES.set(norm(d), { s, at: Date.now() });
          setDirSizes((m) => new Map(m).set(norm(d), s));
        } catch {
          /* 못 읽는 폴더는 빈칸으로 둔다 */
        }
      }
    };
    for (let i = 0; i < DIR_SIZE_LANES; i++) void lane();
    return () => {
      alive = false;
      api.dirSizeStop(token).catch(() => {});
    };
  }, [sizeKey]);
  /** 크기 정렬 · 고른 용량에 쓸 폴더 용량을 입힌다 — 아직 못 센 폴더는 그대로 (0). */
  const sized = useCallback(
    (list: Entry[]) => (dirSizes.size ? list.map((e) => (e.isDir && dirSizes.has(norm(e.path)) ? { ...e, size: dirSizes.get(norm(e.path))!.bytes } : e)) : list),
    [dirSizes],
  );
  /** 크기 칸 글 — 파일은 그대로, 폴더는 센 용량(설정이 켜져 있을 때만) · 세는 동안 「…」. */
  const sizeText = (e: Entry, wait = true) => {
    if (!e.isDir) return formatSize(e, p.view.sizeUnit);
    if (!sizeOn) return "";
    const d = dirSizes.get(norm(e.path));
    if (!d) return wait ? "…" : "";
    return formatSize({ ...e, isDir: false, size: d.bytes }, p.view.sizeUnit);
  };
  const sizeTitle = (e: Entry) => {
    const d = e.isDir ? dirSizes.get(norm(e.path)) : undefined;
    if (!d) return undefined;
    return `${formatBytes(d.bytes)} · 파일 ${d.files.toLocaleString("ko-KR")}개 · 폴더 ${d.dirs.toLocaleString("ko-KR")}개${d.partial ? "\n읽지 못한 하위 폴더가 있어 실제보다 작을 수 있음" : ""}`;
  };

  // ───────── [2] 줄 만들기 ─────────

  /** 파일 경로 → 그 파일의 문서 묶음. */
  const groupOf = useMemo(() => {
    const m = new Map<string, DocGroup>();
    for (const g of groups) for (const f of g.files) m.set(norm(f.path), g);
    return m;
  }, [groups]);

  /** 문제 있는 문서마다 이 자리의 최신판 경로 — 문제 줄을 붙일 자리. 머리의 「문제 N문서」도 이것으로 센다. */
  const issueLead = useMemo(() => {
    const s = new Set<string>();
    for (const g of groups) {
      if (!g.issues.length) continue;
      const here = g.files.find((f) => !f.inHistory && samePath(parentOf(f.path) ?? "", path));
      if (here) s.add(norm(here.path));
    }
    return s;
  }, [groups, path]);
  /** 처리함에 넣을 문서 — 머리의 개수(issueLead)와 같은 셈, 이름 차례로. */
  const issueDocs = useMemo(
    () => groups.filter((g) => g.issues.length && g.files.some((f) => issueLead.has(norm(f.path)))).sort((a, b) => a.title.localeCompare(b.title, "ko")),
    [groups, issueLead],
  );

  /** 종류 · 색 거르기에 쓸 개수 — 지금 보이는 바탕(폴더 목록이나 찾은 것) 기준. */
  const base: Entry[] = deep ? (deep.items ?? []) : (entries ?? []);
  const kindCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of base) m.set(kindOf(e), (m.get(kindOf(e)) ?? 0) + 1);
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 종류 설정이 바뀌면 kindOf 가 다른 답을 낸다
  }, [base, p.view.kinds]);
  const colorCounts = useMemo(() => {
    const m = new Map<TagColor, number>();
    for (const e of base) {
      const c = colorOf(e.path);
      if (c) m.set(c, (m.get(c) ?? 0) + 1);
    }
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- colorOf 는 colors · deepColors 로만 바뀐다
  }, [base, colors, deepColors]);
  const passes = useCallback(
    (e: Entry) => (!kind || kindOf(e) === kind) && (!colorOnly || colorOf(e.path) === colorOnly),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 종류 설정이 바뀌면 kindOf 가 다른 답을 낸다 · colorOf 는 colors · deepColors 로만 바뀐다
    [kind, colorOnly, colors, deepColors, p.view.kinds],
  );
  /** 설정 「찾기에서 제외할 확장자」에 걸려 빠지는가. 찾기 칸 · 스마트 폴더로 찾은 것에만 — 색 표시 · 새 파일은 사용자가 고른 모음이라 그대로 둔다.
   *  찾는 말에 그 확장자를 적었으면(.lnk · 확장자:lnk) 빼지 않는다 — 바로가기를 찾는데 바로가기가 빠지면 안 된다. */
  const skipSet = useMemo(() => new Set(p.view.findSkip), [p.view.findSkip]);
  const skipped = useCallback(
    (e: Entry) =>
      !skipOff && !e.isDir && skipSet.has(e.ext) && (isFind(deep?.scope) || deep?.scope === "smart") && !(spec?.exts.includes(e.ext) || spec?.kindExts.includes(e.ext)),
    [skipOff, skipSet, deep?.scope, spec],
  );
  const skippedCount = useMemo(() => (deep?.items ? deep.items.filter((e) => passes(e) && skipped(e)).length : 0), [deep?.items, passes, skipped]);
  /** 이번 찾기에서 빠지는(빠질 수 있는) 확장자 — 칩 글자. 뺀 것을 다시 보이는 중에도 칩이 남아야 다시 뺄 수 있어 skipOff 와 상관없이 센다. */
  const skipExts = useMemo(() => {
    if (!deep?.items || !(isFind(deep.scope) || deep.scope === "smart")) return [];
    const s = new Set<string>();
    for (const e of deep.items) if (!e.isDir && skipSet.has(e.ext) && !(spec?.exts.includes(e.ext) || spec?.kindExts.includes(e.ext))) s.add(e.ext);
    return [...s];
  }, [deep?.items, deep?.scope, skipSet, spec]);

  const rows = useMemo<Row[]>(() => {
    if (deep) {
      // 찾은 것 — 판으로 접지 않고, 어느 폴더에 있는지를 곁에 적는다.
      // 색 표시는 모든 폴더에서 모으므로 온 자리를 통째로, 문서 안 글은 맞은 곳 앞뒤를 적는다.
      const rel = (fp: string) => {
        const dir = parentOf(fp) ?? "";
        if (deep.scope === "tag" || deep.scope === "recent" || deep.scope === "smart" || isAll(deep.scope)) return dir;
        return samePath(dir, path) ? "" : dir.slice(path.replace(/\\$/, "").length + 1);
      };
      // 모아 보기(스마트 폴더 · 색 표시 · 새 파일)에서는 찾기 칸이 그 결과 안을 추린다 — 찾기 범위(하위 폴더 · 모든 드라이브)는 찾는 말이 곧 deep.q 라 다시 거르지 않는다.
      // 2026.11.24 : 스마트 폴더를 연 채 찾기 칸에 적어도 목록이 그대로였다 (사용자 지적). 이 폴더 목록과 같게 이름 · 메모 · 조건으로 거른다.
      const q = isFind(deep.scope) ? "" : filter.trim().toLowerCase();
      const terms = q.split(/\s+/).filter(Boolean);
      const within = (e: Entry) => {
        if (!q) return true;
        const memo = memoOf(e.path);
        const hay = `${e.name} ${memo ?? ""}`.toLowerCase();
        if (spec) return matches(spec, e, hay, memo, colorOf(e.path));
        return terms.every((t) => hay.includes(t));
      };
      // 자리와 본문 글을 따로 둔다 — 자리는 앞을 줄이고(가까운 폴더가 남게) 본문 글은 뒤를 줄인다 (entryRow 「.where」)
      return sortEntries(sized((deep.items ?? []).filter((e) => passes(e) && !skipped(e) && within(e))), sort, p.view.dirsFirst).map(
        (e): Row => ({ kind: "entry", e, depth: 0, where: rel(e.path) || undefined, snip: (e as Found).snippet ? `…${(e as Found).snippet}…` : undefined }),
      );
    }
    const all = (entries ?? []).filter(passes);
    const q = filter.trim().toLowerCase();
    // 판이 둘 이상인 문서는 이 폴더에 있는 최신판 하나만 남기고 나머지(같은 판 pdf · 지난 판)는 접는다.
    const hidden = new Set<string>();
    const repOf = new Map<string, { group: DocGroup; count: number }>();
    if (fold) {
      for (const g of groups) {
        if (g.files.length < 2) continue;
        const here = g.files.filter((f) => !f.inHistory && samePath(parentOf(f.path) ?? "", path));
        if (here.length === 0) continue;
        repOf.set(norm(here[0].path), { group: g, count: here.length - 1 });
        for (const f of here.slice(1)) hidden.add(norm(f.path));
      }
    }
    const visible = all.filter((e) => !hidden.has(norm(e.path)));
    // 이름 · 문서 제목 · 메모 글 어디에든 있으면 맞다 — 메모로 찾는 일이 이름으로 찾는 일만큼 잦다.
    const terms = q.split(/\s+/).filter(Boolean);
    const has = (e: Entry) => {
      const hay = `${e.name} ${groupOf.get(norm(e.path))?.title ?? ""} ${memos.get(norm(e.path)) ?? ""}`.toLowerCase();
      // 조건이 있으면 Rust 가 푼 조건으로 (찾는 말도 조건 밖 낱말만)
      if (spec) return matches(spec, e, hay, memos.get(norm(e.path)), colors.get(norm(e.path)));
      return terms.every((t) => hay.includes(t));
    };
    const byName = q ? visible.filter(has) : visible;
    const out: Row[] = [];
    for (const e of sortEntries(sized(byName), sort, p.view.dirsFirst)) {
      const rep = repOf.get(norm(e.path));
      const g = rep?.group ?? groupOf.get(norm(e.path));
      out.push({ kind: "entry", e, depth: 0, group: g, hiddenCount: rep?.count });
      // 문제 줄은 문서의 맨 앞 줄(이 자리의 최신판) 밑에 한 번만 — 판을 다 펼친 목록(Ctrl+Shift+D)에서도 같다.
      if (g && g.issues.length > 0 && issueLead.has(norm(e.path))) out.push({ kind: "issue", group: g, stack: !!rep });
      if (rep && open.has(rep.group.key)) {
        for (const f of rep.group.files) {
          if (samePath(f.path, e.path)) continue;
          out.push({
            kind: "entry",
            depth: 1,
            group: rep.group,
            where: f.inHistory ? "「이전판」 폴더" : "이 폴더",
            e: { name: f.name, path: f.path, isDir: false, size: f.size, modified: f.modified, attrs: 0, ext: f.parsed.ext, kind: "" },
          });
        }
        out.push({ kind: "edition", group: rep.group, source: e });
      }
    }
    return out;
  }, [entries, groups, groupOf, issueLead, fold, filter, sort, p.view.dirsFirst, open, path, deep, passes, skipped, memos, spec, colors, deepColors, sized]);

  /** 고르기 · 키보드가 다니는 줄 (새 판 줄은 건너뛴다). */
  const nav = useMemo(() => rows.filter((r): r is EntryRow => r.kind === "entry"), [rows]);
  const navIndex = useMemo(() => new Map(nav.map((r, i) => [r.e.path, i])), [nav]);
  const rowIndex = useMemo(
    () => new Map(rows.map((r, i) => [r.kind === "entry" ? r.e.path : `${r.kind === "issue" ? "!" : "#"}${r.group.key}`, i])),
    [rows],
  );

  const virt = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowH,
    overscan: 20,
  });
  // 줄 높이가 바뀌면 자리를 다시 잰다 — 안 하면 줄이 옛 높이 간격으로 겹치거나 벌어진다
  useEffect(() => virt.measure(), [rowH, virt]);

  useEffect(() => {
    if (focus == null || isGrid) return;
    const i = rowIndex.get(focus);
    if (i != null) virt.scrollToIndex(i, { align: "auto" });
  }, [focus, rowIndex, virt, isGrid, rowH]);

  const toggleOpen = (key: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(key)) n.delete(key);
      else {
        n.add(key);
        setJustOpened({ key, at: Date.now() });
      }
      return n;
    });

  // ───────── [3] 고르기 ─────────

  const selectedEntries = useMemo(() => nav.filter((r) => sel.has(r.e.path)).map((r) => r.e), [nav, sel]);
  const selectedPaths = useCallback(() => selectedEntries.map((e) => e.path), [selectedEntries]);

  const selectOnly = (fp: string) => {
    setSel(new Set([fp]));
    setFocus(fp);
    setAnchor(fp);
  };

  const selectRange = (from: string, to: string, add: boolean) => {
    const a = navIndex.get(from) ?? 0;
    const b = navIndex.get(to) ?? 0;
    const [lo, hi] = a < b ? [a, b] : [b, a];
    const range = nav.slice(lo, hi + 1).map((r) => r.e.path);
    setSel((s) => new Set(add ? [...s, ...range] : range));
    setFocus(to);
  };

  // 끌어서 고르기 — 네모에 걸린 것 + (Ctrl 로 시작했으면) 그전에 고른 것. 끄는 동안 초점은 옮기지 않는다 (초점을 따라 스크롤하면 네모와 다툰다)
  const marq = useMarquee(
    scrollRef,
    (fp) => navIndex.has(fp),
    (hits, base) => {
      setSel(new Set([...base, ...hits]));
      if (hits.length) setAnchor(hits[0]);
    },
  );

  const moveFocus = (delta: number, e: KeyboardEvent) => {
    if (nav.length === 0) return;
    const cur = focus != null ? (navIndex.get(focus) ?? -1) : -1;
    const n = Math.max(0, Math.min(nav.length - 1, cur + delta));
    const target = nav[n].e.path;
    if (e.shiftKey) selectRange(anchor ?? target, target, e.ctrlKey);
    else if (e.ctrlKey) setFocus(target);
    else selectOnly(target);
  };

  const typeBuf = useRef({ text: "", at: 0 });
  const typeSelect = (ch: string) => {
    const now = Date.now();
    const t = typeBuf.current;
    t.text = now - t.at > 800 ? ch : t.text + ch;
    t.at = now;
    const q = t.text.toLowerCase();
    const start = focus != null ? (navIndex.get(focus) ?? -1) : -1;
    const order = [...nav.slice(start + (t.text.length === 1 ? 1 : 0)), ...nav];
    const hit = order.find((r) => r.e.name.toLowerCase().startsWith(q));
    if (hit) selectOnly(hit.e.path);
  };

  // ───────── [4] 동작 ─────────

  /** 미리보기 없이 바로 원래 앱으로 여는 꼴인가 (미리보기 머리의 펼침 · 설정 › 열기에서 고른다). */
  const direct = (e: Entry) => !e.isDir && p.view.directExts.includes(e.ext.toLowerCase());
  /** 연다. `app` 이면 앱 안에서 볼 수 있는 파일도 원래 앱으로 (Shift+Enter · Shift+두 번 누르기). */
  const openEntries = (list: Entry[], app = false) => {
    if (list.length === 1 && list[0].isDir) return p.onGo(list[0].path);
    // 파일 하나를 열 때만 앱 안에서 본다. 여러 개를 고르고 Enter 면 탐색기처럼 모두 기본 앱으로
    if (list.length === 1 && !app && viewKind(list[0].ext) && !direct(list[0])) return setViewing(list[0]);
    for (const e of list) {
      api
        .openItem(e.path)
        .then((navTo) => {
          if (!navTo) return;
          if (list.length === 1) p.onGo(navTo);
          else p.onOpenTab(navTo);
        })
        .catch(report);
    }
  };

  const recycle = (paths: string[]) => {
    if (paths.length === 0) return;
    const run = () => {
      const last = Math.max(...paths.map((x) => navIndex.get(x) ?? 0));
      const next =
        nav.slice(last + 1).find((r) => !paths.includes(r.e.path)) ??
        nav
          .slice(0, last)
          .reverse()
          .find((r) => !paths.includes(r.e.path));
      api
        .recycle(paths)
        .then((r) => {
          say(r === "done" ? `${paths.length}개를 휴지통으로 보냄` : "삭제 취소됨", r === "done" ? "ok" : "warn");
          if (next) pendingFocus.current = { path: next.e.path };
          load(true);
        })
        .catch(report);
    };
    run();
  };

  const startRename = (fp: string) => setRenaming(fp);

  // 2026.11.24 : 이름을 바꿔도 목록에 옛 이름이 남았다 (사용자 지적). 까닭 둘 —
  //   · 찾기 · 스마트 폴더 · 색 모아 보기의 줄은 폴더 목록이 아니라 찾은 결과(deep.items)라, 폴더를 다시 읽어도 바뀌지 않았다.
  //   · NAS(SMB)는 Windows 가 폴더 목록을 몇 초 붙잡아 두어(디렉터리 캐시), 바꾼 바로 뒤에 다시 읽으면 옛 이름이 온다.
  //   그래서 바꾼 줄을 그 자리에서 고쳐 쓰고, 잠시 동안은 다시 읽은 목록에 옛 이름이 와도 새 이름으로 바꿔 읽는다 ([1] withRenames).
  const commitRename = async (e: Entry, value: string) => {
    setRenaming(null);
    const v = value.trim();
    if (!v || v === e.name) return;
    try {
      const r = await api.rename(e.path, v);
      if (r === "done") {
        const to = joinPath(parentOf(e.path) ?? path, v);
        renamedRef.current.push({ from: e.path, to, name: v, at: Date.now() });
        const swap = <T extends Entry>(x: T): T => (samePath(x.path, e.path) ? renamedEntry(x, to, v) : x);
        setEntries((list) => list && list.map(swap));
        setDeep((d) => (d?.items ? { ...d, items: d.items.map(swap) } : d));
        setSel((s) => new Set([...s].map((x) => (samePath(x, e.path) ? to : x))));
        setFocus((f) => (f && samePath(f, e.path) ? to : f));
        setAnchor((a) => (a && samePath(a, e.path) ? to : a));
        // 열린 탭 · 즐겨찾기 · 연결이 그 폴더(또는 그 안)를 가리키면 함께 고친다 (App)
        window.dispatchEvent(new CustomEvent("fd:renamed", { detail: { from: e.path, to } }));
        pendingFocus.current = { path: to };
        load(true);
      }
    } catch (err) {
      report(err);
    }
  };

  const commitMemo = (fp: string, value: string) => {
    setMemoing(null);
    // 줄바꿈은 남기고 앞뒤 빈칸 · 빈 줄만 뗀다 — 긴 메모를 여러 줄로 쓰게.
    const v = value.replace(/\s+$/, "").replace(/^\s+/, "");
    if (v === (memoOf(fp) ?? "")) return;
    api
      .setMemo(fp, v)
      .then((m) => {
        setMemos((old) => {
          const n = new Map(old);
          if (m) n.set(norm(fp), m.text);
          else n.delete(norm(fp));
          return n;
        });
        // 찾은 결과의 메모도 — 지운 메모가 deepMemos 에서 다시 보이지 않게
        setDeep((d) => (d?.items?.some((f) => samePath(f.path, fp)) ? { ...d, items: d.items.map((f) => (samePath(f.path, fp) ? { ...f, memo: m?.text || undefined } : f)) } : d));
      })
      .catch(report);
  };

  /** 색 표시 — 여러 항목에 한 번에. 같은 색을 다시 고르면 뗀다 (TagMenu). */
  const applyColor = (paths: string[], c: TagColor | null) => {
    setTagMenu(null);
    if (!paths.length) return;
    Promise.all(paths.map((fp) => api.setColor(fp, c)))
      .then(() => {
        const put = (old: Map<string, TagColor>) => {
          const n = new Map(old);
          for (const fp of paths) {
            if (c) n.set(norm(fp), c);
            else n.delete(norm(fp));
          }
          return n;
        };
        setColors(put);
        // 찾은 결과의 색도 — 안 그러면 이 폴더 밖 항목은 뗀 색이 그대로 남는다 (colorOf 가 deepColors 를 본다)
        setDeepColors(put);
        // 색 표시 모아 보기에서 그 색을 떼거나 다른 색으로 바꾸면 더는 그 모음이 아니다
        const gone = new Set(paths.map(norm));
        setDeep((d) => (d?.scope === "tag" && d.items && c !== d.color ? { ...d, items: d.items.filter((f) => !gone.has(norm(f.path))) } : d));
        window.dispatchEvent(new CustomEvent("fd:colors"));
      })
      .catch(report);
  };

  const newFolder = () =>
    api
      .newFolder(path)
      .then((np) => {
        pendingFocus.current = { path: np, rename: true };
        load(true);
      })
      .catch(report);

  /** 복사 · 잘라내기. 메뉴는 고른 경로를 넘긴다 — 메뉴를 띄우며 고른 줄(selectOnly)은 이 함수가 만들어질 때 아직 sel 에 없다. */
  const clip = (verb: "copy" | "cut", paths = selectedPaths()) => {
    if (paths.length === 0) return;
    api
      .shellVerb(paths, verb, path)
      .then(() => say(`${paths.length}개 ${verb === "copy" ? "복사함" : "잘라냄"}`, "ok"))
      .catch(report);
  };

  const paste = () =>
    api
      .pasteFiles(path)
      .then((r) => r === "aborted" && say("붙여넣기 취소됨", "warn"))
      .catch(report);

  /** 실행 취소 — 이 앱에서 한 마지막 파일 작업을 거꾸로 (src-tauri `undo.rs`). 2026.11.17 더했다. */
  const undo = () =>
    api
      .undoLast()
      .then((m) => {
        say(m ?? "되돌릴 작업 없음", m ? "ok" : undefined);
        if (m) load(true);
      })
      .catch(report);

  /** 새 판을 낼 수 있는 파일인가 — 이름이 「문서명_v판_날짜」 꼴이고 이 폴더(이전판 밖)에 있다. */
  const editionSource = (e: Entry): DocGroup | null => {
    const g = groupOf.get(norm(e.path));
    const f = g?.files.find((x) => samePath(x.path, e.path));
    return g && f && !f.inHistory && f.parsed.version.length > 0 && f.parsed.date ? g : null;
  };

  /** 메뉴의 「새 판…」 — 펼친 줄이 없어도(격자 · 접힌 문서) 알림 줄에서 계획을 보이고 묻는다. */
  const menuEdition = (e: Entry) =>
    api
      .planEdition(e.path, today())
      .then((pl) =>
        setMsg({
          text: `새 판 ${pl.newName}${pl.retire.length ? ` · 「이전판」 폴더로 옮김: ${pl.retire.map(baseName).join(" · ")}` : ""}`,
          actions: [
            { label: "새 판 내기", run: () => doEdition(e), primary: true },
            { label: "취소", run: () => setMsg(null) },
          ],
        }),
      )
      .catch(report);

  const copyPaths = (paths: string[]) =>
    navigator.clipboard
      .writeText(paths.join("\r\n"))
      .then(() => say(paths.length === 1 ? "경로 복사함" : `경로 ${paths.length}개 복사함`, "ok"))
      .catch(report);

  /** 판 목록 창을 그 줄 밑에 띄운다 (메뉴 「판 목록 보기」). */
  const showEditions = (e: Entry) => {
    const g = groupOf.get(norm(e.path));
    const b = document.querySelector(`[data-path="${CSS.escape(e.path)}"]`)?.getBoundingClientRect();
    if (g) setEdList({ x: b ? b.left + 24 : 80, y: b ? b.bottom + 2 : 80, key: g.key });
  };

  // ───── 오른쪽 메뉴 ─────
  // 2026.11.13 : 셸 메뉴 위에 항목을 얹던 것을 filedesk 가 그리는 메뉴(ContextMenu)로 바꿨다. 셸 메뉴는 그 맨 아래 「더 보기」 ·
  //   Shift+오른쪽 단추 · Shift+F10 으로 연다. `at` 은 메뉴를 띄울 자리 — 마우스면 누른 곳, 키보드면 초점 줄 밑.

  /** 셸 메뉴 (탐색기와 같은 것) — 「이름 바꾸기」만 목록 칸에서 고치도록 돌려받는다. */
  const shellItemMenu = (paths: string[], e: Entry) =>
    api
      .contextMenu(paths, parentOf(e.path) ?? path)
      .then((r) => r === "rename" && startRename(e.path))
      .catch(report);
  const shellBackgroundMenu = () => api.backgroundMenu(path).catch(report);

  const itemMenu = (e: Entry, at: { x: number; y: number }, shell = false, waited = false) => {
    let list = selectedEntries;
    if (!sel.has(e.path)) {
      selectOnly(e.path);
      list = [e];
    }
    const paths = list.map((x) => x.path);
    if (shell) return void shellItemMenu(paths, e);
    const one = list.length === 1;
    // 연결 프로그램 목록을 아직 모르면 잠깐(0.25초까지) 기다렸다 그린다 — 처음 누를 때만 메뉴 모양이 다르지 않게
    //   못 받으면 「연결 프로그램…」(Windows 고르기 창) 한 줄로 그린다
    if (one && !e.isDir && !waited && !cachedApps(e.ext)) {
      void Promise.race([appsFor(e.ext), new Promise((r) => window.setTimeout(r, 250))]).then(() => itemMenu(e, at, false, true));
      return;
    }
    const apps = one && !e.isDir ? cachedApps(e.ext) : undefined;
    const def = apps?.find((a) => a.default);
    const inApp = one && !e.isDir && !!viewKind(e.ext);
    const dir = parentOf(e.path) ?? path;
    const items: CtxEntry[] = [
      {
        quick: [
          { icon: "cut", label: "잘라내기", hint: "Ctrl+X", run: () => clip("cut", paths) },
          { icon: "copy", label: "복사", hint: "Ctrl+C", run: () => clip("copy", paths) },
          { icon: "rename", label: "이름 바꾸기", hint: "F2", run: () => startRename(e.path), disabled: !one },
          { icon: "trash", label: "휴지통으로", hint: "Delete", run: () => recycle(paths) },
        ],
      },
      // 2026.11.30 : 앱 안에서 볼 수 있는 파일은 「미리보기」와 「…에서 열기」를 나란히 — 무엇이 열리는지 눌러 보기 전에 안다
      inApp
        ? direct(e)
          ? { label: def ? `${def.name}에서 열기` : "기본 앱으로 열기", hint: "Enter", strong: true, icon: def?.icon, run: () => openEntries(list, true) }
          : { label: "미리보기", hint: "Enter", strong: true, run: () => openEntries(list) }
        : { label: "열기", hint: "Enter", strong: true, run: () => openEntries(list) },
    ];
    if (inApp)
      items.push(
        direct(e)
          ? { label: "미리보기", run: () => setViewing(e) }
          : { label: def ? `${def.name}에서 열기` : "기본 앱으로 열기", hint: "Shift+Enter", icon: def?.icon, run: () => openEntries(list, true) },
      );
    if (one && e.isDir)
      items.push({ label: "새 탭에서 열기", run: () => p.onOpenTab(e.path) }, { label: p.split ? "옆 칸에서 열기" : "나눠서 옆에 열기", run: () => p.onOpenBeside(e.path) });
    items.push("sep", { colors: one ? colorOf(e.path) : null, pick: (c) => applyColor(paths, c) });
    if (one) items.push({ label: memoOf(e.path) ? "메모 편집…" : "메모 붙이기…", hint: "Ctrl+M", run: () => setMemoing(e.path) });
    items.push({ label: "즐겨찾기에 추가", hint: "Ctrl+D", run: () => p.onPin(list.map((x) => ({ path: x.path, isDir: x.isDir }))) });
    if (one && (groupOf.get(norm(e.path))?.files.length ?? 0) > 1) items.push({ label: "판 목록 보기…", run: () => showEditions(e) });
    if (one && editionSource(e)) items.push({ label: "새 판 내기…", run: () => menuEdition(e) });
    items.push("sep");
    // 2026.11.17 : 탐색기 첫 메뉴에 있는 「연결 프로그램」을 「더 보기」 밖으로 꺼냈다 — 매번 한 단계 더 들어가야 했다
    // 2026.11.30 : 하위 메뉴로 앱을 바로 늘어놓는다 (미리보기 머리의 펼침과 같은 목록). 목록을 못 받았으면 Windows 고르기 창 하나
    const chooseApp = () => api.shellVerb(paths, "openas", dir).catch(report);
    if (one && !e.isDir)
      items.push(
        apps?.length
          ? {
              label: "연결 프로그램",
              children: [
                ...apps.map((a) => ({ label: a.name, icon: a.icon || undefined, hint: a.default ? "기본" : undefined, run: () => (a.default ? openEntries(list, true) : api.openWith(e.path, a.id).catch(report)) })),
                "sep" as const,
                { label: "다른 앱 선택…", run: chooseApp },
              ],
            }
          : { label: "연결 프로그램…", run: chooseApp },
      );
    items.push(
      { label: "경로 복사", hint: "Ctrl+Shift+C", run: () => copyPaths(paths) },
      { label: "속성", hint: "Alt+Enter", run: () => api.shellVerb(paths, "properties", dir).catch(report) },
      "sep",
      { label: "더 보기", hint: "Shift+F10", run: () => shellItemMenu(paths, e) },
    );
    setCtx({ ...at, label: one ? e.name : `${list.length}개`, items });
  };

  /** 고른 것 없이 즐겨찾기에 더하기 — 스마트 폴더를 보는 중이면 그 스마트 폴더를, 아니면 이 폴더를. */
  const pinHere = () => (deep?.scope === "smart" && deep.smart ? p.onPinSmart(deep.smart) : p.onPin([{ path, isDir: true }]));
  // 왼쪽 즐겨찾기 「＋」 — 키보드를 받는 칸이 Ctrl+D 와 같게 담는다 (App onPinHere). 무엇을 보는지는 칸만 안다.
  //   단축키 처리기([6])처럼 그릴 때마다 다시 건다 — 보는 것 · 스마트 폴더 목록이 늘 지금 것이게
  useEffect(() => {
    if (!p.active) return;
    window.addEventListener("fd:pin-here", pinHere);
    return () => window.removeEventListener("fd:pin-here", pinHere);
  });
  // 보던 스마트 폴더를 지웠다 — 모아 보기를 끝낸다 (App deleteSmart)
  useEffect(() => {
    const gone = (ev: Event) => setDeep((d) => (d?.scope === "smart" && d.smart?.id === (ev as CustomEvent<string>).detail ? null : d));
    window.addEventListener("fd:smart-gone", gone);
    return () => window.removeEventListener("fd:smart-gone", gone);
  }, []);

  const backgroundMenu = async (at: { x: number; y: number }, shell = false) => {
    setSel(new Set());
    if (shell) return void shellBackgroundMenu();
    // 탐색기처럼 무엇을 되돌릴지 글자로 보인다 — 「실행 취소: 이름 바꾸기」
    const undoLabel = await api.undoPeek().catch(() => null);
    const items: CtxEntry[] = [
      ...(undoLabel ? [{ label: `실행 취소: ${undoLabel}`, hint: "Ctrl+Z", run: undo }, "sep" as const] : []),
      { label: "새 폴더", hint: "Ctrl+Shift+N", run: newFolder },
      { label: "붙여넣기", hint: "Ctrl+V", run: paste },
      "sep",
      { label: "보기", children: STEPS.map((l, i) => ({ label: l, checked: stepOf(p.view) === i, run: () => p.zoom(() => i) })) },
      // 2026.11.24 : 사용자 요청 「수정일 기준 정렬」. 열 머리를 눌러야만 바뀌어(격자 보기는 머리 줄 단추) 탐색기처럼 메뉴에서 고르는 길을 더했다
      {
        label: "정렬 기준",
        children: [
          ...SORT_KEYS.map(([k, l]) => ({ label: l, checked: sort.key === k, run: () => pickSort((s) => (s.key === k ? s : { key: k, asc: k === "name" || k === "kind" })) })),
          "sep" as const,
          { label: sort.key === "modified" ? "최신순" : sort.key === "size" ? "큰 순" : "내림차순", checked: !sort.asc, run: () => pickSort((s) => ({ ...s, asc: false })) },
          { label: sort.key === "modified" ? "오래된 순" : sort.key === "size" ? "작은 순" : "오름차순", checked: sort.asc, run: () => pickSort((s) => ({ ...s, asc: true })) },
        ],
      },
      // 2026.11.27 : 사용자 요청 「표시할 열을 편집하게」. 열 머리 오른쪽 클릭 · 설정에만 있어 찾기 어려웠다 — 목록 보기에서만 (격자에는 열이 없다)
      ...(isGrid
        ? []
        : [
            {
              label: "표시할 열",
              children: [
                ...(Object.keys(COL_LABEL) as ColKey[])
                  // 판 열은 판 관리를 켰을 때만 있다 (설정 「목록 열」과 같은 기준)
                  .filter((c) => c !== "ver" || p.view.editions)
                  .map((c) => ({ label: COL_LABEL[c], checked: colOn(c), run: () => toggleCol(c) })),
                "sep" as const,
                { label: "열 너비 처음대로", run: resetColWidths },
              ],
            },
          ]),
      { label: p.split ? "나눠 보기 끄기" : "나눠 보기", hint: "Ctrl+\\", run: p.onToggleSplit },
      { label: "새로 고침", hint: "F5", run: () => load(true) },
      "sep",
      { label: deep?.scope === "smart" && deep.smart ? "이 스마트 폴더 즐겨찾기에 추가" : "이 폴더 즐겨찾기에 추가", hint: "Ctrl+D", run: pinHere },
      { label: "이 폴더 경로 복사", run: () => copyPaths([path]) },
      { label: "속성", run: () => api.shellVerb([path], "properties", parentOf(path) ?? path).catch(report) },
      "sep",
      { label: "더 보기", hint: "Shift+F10", run: shellBackgroundMenu },
    ];
    setCtx({ ...at, label: "이 폴더", items });
  };

  /** 키보드(메뉴 키 · Shift+F10)로 열 때 띄울 자리 — 초점 줄 밑, 없으면 목록 왼쪽 위. */
  const menuAt = (fp?: string) => {
    const r = fp ? scrollRef.current?.querySelector(`[data-path="${CSS.escape(fp)}"]`)?.getBoundingClientRect() : undefined;
    const l = scrollRef.current?.getBoundingClientRect();
    return r ? { x: r.left + 32, y: r.bottom - 4 } : { x: (l?.left ?? 0) + 24, y: (l?.top ?? 0) + 24 };
  };

  const askEdition = (g: DocGroup, source: Entry) =>
    api
      .planEdition(source.path, today())
      .then((pl) => setPlan({ key: g.key, kind: "edition", plan: pl }))
      .catch(report);

  const doEdition = (source: Entry) => {
    setPlan(null);
    api
      .newEdition(source.path, today())
      .then((np) => {
        say(`새 판 만듦: ${baseName(np)}`, "ok");
        pendingFocus.current = { path: np };
        load(true);
      })
      .catch(report);
  };

  const askRetire = (g: DocGroup) =>
    api
      .planRetire(path, g.key)
      .then((files) => setPlan({ key: g.key, kind: "retire", files }))
      .catch(report);

  const doRetire = (g: DocGroup) => {
    setPlan(null);
    api
      .retireEditions(path, g.key)
      .then((n) => {
        say(`지난 판 ${n}개를 「이전판」 폴더로 옮김`, "ok");
        load(true);
      })
      .catch(report);
  };

  /** 처리함의 지난 판 옮기기 — 문서마다 차례로 옮기고 한 번만 다시 읽는다. 옮긴 수를 돌려준다. */
  const retireMany = async (gs: DocGroup[]) => {
    let n = 0;
    try {
      for (const g of gs) n += await api.retireEditions(path, g.key);
      say(`지난 판 ${n}개를 「이전판」 폴더로 옮김`, "ok");
    } catch (err) {
      report(err);
    }
    await load(true);
    return n;
  };

  /** 처리함의 「목록에서 보기」 — 창을 닫고 그 문서의 최신판 줄을 고른다. 목록이면 판을 펼친다 (격자는 펼칠 자리가 없어 고르기만). */
  const showIssue = (g: DocGroup) => {
    setInbox(false);
    const lead = g.files.find((f) => issueLead.has(norm(f.path)));
    if (!isGrid) setOpen((s) => new Set(s).add(g.key));
    if (lead) selectOnly(lead.path);
  };

  const go = async (input: string): Promise<string | null> => {
    try {
      p.onGo(await api.resolveInput(input, path));
      return null;
    } catch (e) {
      return errText(e);
    }
  };

  const up = () => {
    const parent = parentOf(path);
    if (parent) p.onGo(parent);
  };

  /** 머리 경로 자리에 보일 모아 보기 이름 — 폴더 밖에서 모은 것(스마트 폴더 · 색 표시 · 새 파일 · 모든 드라이브)만.
   *  하위 폴더 · 본문 찾기는 이 폴더 안이라 경로를 그대로 둔다. */
  const virtualAt = useMemo(() => {
    if (!deep) return null;
    const onExit = () => setDeep(null);
    if (deep.scope === "smart") return { root: "스마트 폴더", label: deep.smart?.name || deep.q, onExit };
    if (deep.scope === "tag") return { root: "색 표시", label: deep.q, onExit };
    if (deep.scope === "recent") return { root: "새 파일", label: deep.q, onExit };
    if (isAll(deep.scope)) return { root: "모든 드라이브", label: `「${deep.q}」 찾기`, onExit };
    return null;
  }, [deep]);
  // 탭 이름도 모아 보기 이름으로 — 2026.11.24 : 스마트 폴더를 눌러도 탭에 앞 폴더 이름이 남았다 (사용자 지적)
  const viewTitle = virtualAt ? virtualAt.label : null;
  useEffect(() => {
    p.onTitle?.(viewTitle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewTitle]);

  // ───────── [5] 끌기 ─────────

  /** space: 목록 줄의 칸 밖(좌우 여백)을 눌렀다 — 끌면 앱 밖으로 끌기가 아니라 끌어서 고르기다. */
  const press = useRef<{ x: number; y: number; entry: Entry; wasSelected: boolean; mods: boolean; second: boolean; space: boolean } | null>(null);
  /** 한 번 누르기로 폴더에 들어간 때. 두 번 누르기가 손에 익은 사람의 둘째 누르기는 새 폴더의 줄에 떨어진다 —
   *  막지 않으면 그 줄(폴더면 한 단계 더 · 파일이면 열기)까지 간다. */
  const singleAt = useRef(0);
  const singleFolder = (e: Entry) => p.view.folderClick === "single" && e.isDir;

  useEffect(() => {
    const move = (e: MouseEvent) => {
      const pr = press.current;
      if (!pr || !(e.buttons & 1)) return;
      if (Math.hypot(e.clientX - pr.x, e.clientY - pr.y) < DRAG_PX) return;
      press.current = null;
      if (pr.space) return marq.start(pr.x, pr.y, pr.mods ? new Set(sel) : new Set());
      const paths = sel.has(pr.entry.path) ? selectedPaths() : [pr.entry.path];
      api.dragOut(paths).catch(report);
    };
    const upH = () => {
      const pr = press.current;
      press.current = null;
      if (!pr || pr.mods) return;
      if (singleFolder(pr.entry)) {
        if (pr.second) return;
        singleAt.current = Date.now();
        openEntries([pr.entry]);
      } else if (pr.wasSelected) selectOnly(pr.entry.path);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", upH);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", upH);
    };
  });

  /** 목록을 누르면 입력 칸에서 손을 뗀 것이다. 줄 누르기는 preventDefault 로 초점을 옮기지 않으므로 직접 닫는다 —
   *  안 닫으면 이어지는 Delete · Enter 가 입력 칸에 들어간다 (11-11 앱 시험에서 잡힘). */
  const leaveInputs = () => {
    const a = document.activeElement as HTMLElement | null;
    if (a && a.tagName === "INPUT") a.blur();
  };

  const onRowDown = (ev: React.MouseEvent, e: Entry) => {
    if (ev.button !== 0) return;
    if ((ev.target as HTMLElement).closest("button, input")) return;
    ev.preventDefault();
    leaveInputs();
    const wasSelected = sel.has(e.path);
    if (ev.shiftKey) selectRange(anchor ?? e.path, e.path, ev.ctrlKey);
    else if (ev.ctrlKey) {
      setSel((s) => {
        const n = new Set(s);
        if (n.has(e.path)) n.delete(e.path);
        else n.add(e.path);
        return n;
      });
      setFocus(e.path);
      setAnchor(e.path);
    } else if (!wasSelected) selectOnly(e.path);
    // 2026.11.24 : 이름 · 아이콘만 파일을 끌고 수정일 · 크기 칸은 끌어서 고르기였다 — 줄 어디를 잡든 파일을 끄게 바꿨다 (사용자 지적 「날짜 쪽을 끌면 박스 선택이 되어 불편」).
    //   끌어서 고르기는 목록 아래 빈 곳 · 줄 좌우 가장자리 여백에서 시작한다.
    const space = !isGrid && ev.target === ev.currentTarget;
    press.current = { x: ev.clientX, y: ev.clientY, entry: e, wasSelected, mods: ev.ctrlKey || ev.shiftKey, second: ev.detail >= 2, space };
  };

  /** 두 번 누르기 — 연다. 한 번 누르기로 폴더에 든 바로 뒤의 둘째 누르기는 버린다 (`singleAt`). */
  const onRowDouble = (ev: React.MouseEvent, e: Entry) => {
    if ((ev.target as HTMLElement).closest("button")) return;
    if (singleFolder(e) || Date.now() - singleAt.current < 800) return;
    openEntries([e], ev.shiftKey);
  };

  // ───────── [6] 단축키 ─────────

  useEffect(() => {
    // 앱 안 보기 중에는 그쪽이 키를 받는다 — 편집기에서 친 Backspace · Delete 가 목록 동작이 되지 않게
    if (!p.active || viewing) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea")) return;
      const k = e.key;
      const lk = k.toLowerCase();
      const ctrl = e.ctrlKey && !e.altKey;
      const focusRow = focus != null ? nav[navIndex.get(focus) ?? -1] : undefined;
      let handled = true;
      if (ctrl && (lk === "f" || lk === "e")) filterRef.current?.focus();
      // 찾은 목록에 내려와서도 범위를 돌린다 — 결과를 보다가 넓히려고 찾기 칸으로 돌아가지 않게
      else if (k === "Tab" && !e.ctrlKey && !e.altKey && canCycle()) cycleScope(e.shiftKey ? -1 : 1);
      else if (ctrl && (k === "=" || k === "+" || k === "-" || k === "0")) {
        // 크기 사다리 — 브라우저 확대 대신. 0 은 보통 목록으로
        p.zoom((s) => (k === "0" ? 1 : Math.min(LAST_STEP, s + (k === "-" ? -1 : 1))));
      }
      else if (k === "Escape" && (deep || kind || colorOnly) && !msg) {
        setDeep(null);
        setKind(null);
        setColorOnly(null);
      }
      else if (ctrl && e.shiftKey && lk === "d") p.view.editions && setFold((v) => !v);
      else if (ctrl && lk === "d")
        selectedEntries.length ? p.onPin(selectedEntries.map((x) => ({ path: x.path, isDir: x.isDir }))) : pinHere();
      else if (e.altKey && !e.ctrlKey && /^Digit[0-7]$/.test(e.code) && selectedEntries.length) {
        const n = Number(e.code.slice(5));
        applyColor(selectedPaths(), n === 0 ? null : TAG_COLORS[n - 1]);
      }
      else if (k === "Backspace" || (e.altKey && k === "ArrowLeft")) p.onBack();
      else if (e.altKey && k === "ArrowRight") p.onFwd();
      else if (e.altKey && k === "ArrowUp") up();
      else if (k === "F5") load(true);
      else if (k === "F4" || (ctrl && lk === "l") || (e.altKey && lk === "d")) addrRef.current?.edit();
      else if (k === "Escape" && msg) setMsg(null);
      else if (isGrid && (k === "ArrowRight" || k === "ArrowLeft")) moveFocus(k === "ArrowRight" ? 1 : -1, e);
      else if (k === "ArrowDown") moveFocus(isGrid ? gridCols.current : 1, e);
      else if (k === "ArrowUp") moveFocus(isGrid ? -gridCols.current : -1, e);
      // 판 펼치기 · 접기 (나무 목록 관습)
      else if (k === "ArrowRight" && focusRow?.depth === 0 && focusRow.hiddenCount != null && focusRow.group) {
        const key = focusRow.group.key;
        if (!open.has(key)) setJustOpened({ key, at: Date.now() });
        setOpen((s) => new Set(s).add(key));
      } else if (k === "ArrowLeft" && focusRow?.group && open.has(focusRow.group.key)) {
        const key = focusRow.group.key;
        toggleOpen(key);
        const rep = nav.find((r) => r.depth === 0 && r.group?.key === key);
        if (rep) selectOnly(rep.e.path);
      } else if (k === "Home") moveFocus(-Infinity, e);
      else if (k === "End") moveFocus(Infinity, e);
      else if (k === "PageDown") moveFocus(isGrid ? gridCols.current * 3 : Math.floor((scrollRef.current?.clientHeight ?? 400) / rowH), e);
      else if (k === "PageUp") moveFocus(isGrid ? -gridCols.current * 3 : -Math.floor((scrollRef.current?.clientHeight ?? 400) / rowH), e);
      else if (k === "Enter" && e.altKey) api.shellVerb(selectedPaths(), "properties", path).catch(report);
      else if (k === "Enter") openEntries(selectedEntries, e.shiftKey);
      else if (k === "F2" && focus) startRename(focus);
      else if (ctrl && lk === "m" && focus) setMemoing(focus);
      else if (k === "Delete") recycle(selectedPaths());
      else if (ctrl && e.shiftKey && lk === "n") newFolder();
      else if (ctrl && e.shiftKey && lk === "c") copyPaths(selectedPaths().length ? selectedPaths() : [path]);
      else if (ctrl && lk === "a") setSel(new Set(nav.map((r) => r.e.path)));
      else if (ctrl && lk === "c") clip("copy");
      else if (ctrl && lk === "x") clip("cut");
      else if (ctrl && lk === "v") paste();
      else if (ctrl && lk === "z") undo();
      // 메뉴 키는 filedesk 메뉴 · Shift+F10 은 셸 메뉴 (Windows 11 과 같다)
      else if ((k === "F10" && e.shiftKey) || k === "ContextMenu") {
        const shell = k === "F10";
        if (focusRow) itemMenu(focusRow.e, menuAt(focusRow.e.path), shell);
        else backgroundMenu(menuAt(), shell);
      } else if (k.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey && k !== " ") typeSelect(k);
      else handled = false;
      if (handled) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // 휠 처리기는 한 번만 건다 — 탭이 다른 칸으로 옮겨 가면 zoom 이 바뀌므로 늘 지금 것을 부른다.
  const zoomRef = useRef(p.zoom);
  zoomRef.current = p.zoom;
  // Ctrl+휠 — 크기 사다리를 한 칸씩 (목록 촘촘 · 목록 · 격자 넷). 칸이 바뀌어도 보던 항목은 화면 안에 붙든다 (아래 [5-1]).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let last = 0;
    const onWheel = (ev: WheelEvent) => {
      if (!ev.ctrlKey) return;
      ev.preventDefault();
      const now = Date.now();
      if (now - last < 140) return; // 휠 한 칸에 이벤트가 여럿 온다 (정밀 터치패드)
      last = now;
      const up = ev.deltaY < 0;
      zoomRef.current((s) => s + (up ? 1 : -1));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ───────── [7] 그리기 ─────────

  /** 열 너비 끌기 — 손잡이는 판 · 고친 날 · 크기 열의 <왼쪽> 경계에 있다. 머리 줄만이 아니라 목록 끝까지 경계선 전체가 손잡이다 (2026.11.27).
   *  2026.11.11 : 오른쪽 경계에 두었더니, 이 열들은 창 오른쪽에 붙어 있어 넓히면 왼쪽 경계가 반대로 밀려 잡은 선이 마우스를 따라오지 않았다.
   *  이름 열은 남는 너비를 다 쓰므로 따로 끌 손잡이가 없다 — 그 오른쪽 경계가 곧 다음 열의 왼쪽 손잡이다. */
  /** 이 칸이 지금 좁은 칸 너비를 쓰는가 — CSS 의 컨테이너 조건(680px)이 다는 표시(--cols-mode)를 읽는다. 칸 너비를 JS 로 다시 재면 경계에서 어긋난다. */
  const narrowNow = (el: Element) => getComputedStyle(el).getPropertyValue("--cols-mode").trim() === "narrow";
  /** 2026.11.26 : 끌기는 <화면에 보이는 너비>에서 시작한다. 설정 너비에서 시작하면 열이 그보다 좁게 그려져 있을 때
   *  처음 끄는 만큼은 아무것도 바뀌지 않아 「줄일 수 없다」로 보였다. */
  const startResize = (ev: React.MouseEvent, i: number) => {
    ev.preventDefault();
    ev.stopPropagation();
    const x0 = ev.clientX;
    const head = (ev.currentTarget as HTMLElement).parentElement!;
    const narrow = narrowNow(head);
    const base = [...(narrow ? p.colsNarrow : p.cols)];
    const shown = head.getBoundingClientRect().width;
    if (shown > 0) base[i] = Math.round(shown);
    const set = narrow ? p.setColsNarrow : p.setCols;
    // 넓힐 수 있는 끝 — 이름 열이 제 최소 너비(좁은 칸 120 · 넓은 칸 설정값)까지 내어 준 만큼. 넘기면 오른쪽 열이 칸 밖으로 밀려 잘린다
    const name = head.parentElement?.querySelector<HTMLElement>(":scope > .col-0")?.getBoundingClientRect().width ?? 0;
    const spare = Math.max(0, Math.round(name) - (narrow ? 120 : p.cols[0]));
    document.body.classList.add("col-resizing");
    setResizing(i);
    const move = (m: MouseEvent) => {
      const next = [...base];
      next[i] = Math.max(56, Math.min(base[i] + spare, Math.round(base[i] - (m.clientX - x0))));
      set(next);
    };
    const upH = () => {
      document.body.classList.remove("col-resizing");
      setResizing(null);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", upH);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", upH);
  };
  /** 보일 열 — 이름은 늘, 판 · 고친 날 · 종류 · 크기는 설정(열 머리 오른쪽 단추)으로 숨긴다. */
  const colOn = (c: ColKey) => (c !== "ver" || p.view.editions) && !p.view.hiddenCols.includes(c);
  // 2026.11.12 : 좁아질 때 판 열을 가장 먼저 지우던 것을 뒤집었다 — 나눠 보기(정본 · 자료 견주기)에서 두 칸 다 판이 사라졌다.
  //   이제 접는 순서는 크기 → 고친 날 → 판. 좁은 칸의 판 열은 눈금을 빼고 「v3 11-01」 글자만 남긴다.
  //   wide : 설정 너비 그대로 · narrow : 판은 글자 폭 · tight : 크기도 접는다 · least : 고친 날도 접는다 (styles.css 「좁은 칸」)
  //   2026.11.26 : 좁은 칸(narrow · tight · least)은 좁은 칸 너비(colsNarrow)를 쓰고 거기서도 끌어 바꾼다
  const colTemplate = (w: "wide" | "narrow" | "tight" | "least") => {
    const c = w === "wide" ? p.cols : p.colsNarrow;
    return [
      w === "wide" ? `minmax(${c[0]}px, 1fr)` : "minmax(120px, 1fr)",
      colOn("ver") ? `${c[1]}px` : "",
      colOn("date") && w !== "least" ? `${c[2]}px` : "",
      // 종류는 좁아지면 가장 먼저 접는다 — 확장자가 이름 끝에 남아 있어 잃는 것이 가장 적다
      colOn("kind") && w === "wide" ? `${c[4]}px` : "",
      colOn("size") && (w === "wide" || w === "narrow") ? `${c[3]}px` : "",
    ]
      .filter(Boolean)
      .join(" ");
  };
  // 수정일 꼴은 그 열의 실제 너비로 고른다 — 칸을 나누거나 열을 끌어 좁히면 시각 · 연도 앞자리를 차례로 뺀다 (util pickDateFit)
  const [dateFit, setDateFit] = useState<DateFit>("full");
  useEffect(() => {
    const sec = sectionRef.current;
    const col = sec?.querySelector<HTMLElement>(".cols > .col-2");
    if (!sec || !col) return;
    const host = sec.querySelector<HTMLElement>(".list") ?? sec;
    const ro = new ResizeObserver(() => col.clientWidth > 0 && setDateFit(pickDateFit(col.clientWidth, host)));
    ro.observe(col);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGrid, p.view.hiddenCols.join(), p.view.editions]);
  const colsTemplate = colTemplate("wide");
  const narrowCols = colTemplate("narrow");
  const tightCols = colTemplate("tight");
  const leastCols = colTemplate("least");
  const toggleCol = (c: ColKey) =>
    p.setView((v) => ({ ...v, hiddenCols: v.hiddenCols.includes(c) ? v.hiddenCols.filter((x) => x !== c) : [...v.hiddenCols, c] }));
  /** 넓은 칸 · 좁은 칸 너비를 함께 처음대로 — 열 머리 메뉴 · 빈 곳 메뉴가 같이 쓴다. */
  const resetColWidths = () => {
    p.setCols(DEFAULT_COLS);
    p.setColsNarrow(DEFAULT_COLS_NARROW);
  };

  const header = (key: SortKey | null, label: string, i: number, align = "", title?: string) => (
    <div
      className={"col " + align + ` col-${i}`}
      role="columnheader"
      title={title}
      aria-sort={key && sort.key === key ? (sort.asc ? "ascending" : "descending") : undefined}
    >
      {key ? (
        <button
          className={"col-btn" + (sort.key === key ? " sorted" : "")}
          onClick={() => pickSort((s) => nextSort(s, key))}
        >
          {label}
          {sort.key === key && <span className="sort-mark">{sort.asc ? "↑" : "↓"}</span>}
        </button>
      ) : (
        <span className="col-btn">{label}</span>
      )}
    </div>
  );
  /** 열 너비 손잡이 한 칸 — 머리부터 목록 끝까지 긋는 경계선(.col-guides)과 같은 자리 · 같은 높이에 선다 (styles.css 「열 손잡이」). */
  const grip = (i: number) => (
    <span className={`col-${i}`}>
      <span
        className="resizer"
        title="너비 조절 · 두 번 눌러 처음대로"
        onMouseDown={(e) => startResize(e, i)}
        onDoubleClick={(e) =>
          narrowNow(e.currentTarget.parentElement!)
            ? p.setColsNarrow(p.colsNarrow.map((w, j) => (j === i ? DEFAULT_COLS_NARROW[i] : w)))
            : p.setCols(p.cols.map((w, j) => (j === i ? DEFAULT_COLS[i] : w)))
        }
      />
    </span>
  );

  // 2026.11.12 : 거르기 줄에 다섯 역할(보는 곳 · 조건 · 종류 · 범위 · 저장)이 같은 알약으로 섞여 있었다.
  //   「어디서 찾나」(범위)와 「이름 붙여 두기」(저장)는 찾기 칸의 일이라 찾기 칸 곁으로 올리고,
  //   거르기 줄에는 보이는 것을 추리는 것(문제 문서 · 조건 · 종류 · 색)만 남긴다. 「문제 문서」도 거르기라 머리에서 그 줄 맨 앞으로 내렸다.
  const finding = !!filter.trim() && (!deep || isFind(deep.scope));
  const right = (
    <>
      {finding && (
        <span className="scope" role="group" aria-label="찾을 범위">
          {/* 2026.11.11 : 찾은 수는 지금 범위 단추에 붙인다 — 빈 목록이 「없다」를 문장으로 되풀이하지 않게. */}
          <button className="kind" aria-pressed={!deep} onClick={() => setDeep(null)} title="이 폴더에서 찾기 (Tab: 범위 바꾸기)">
            이 폴더{!deep && entries && <span className="kind-n">{rows.length}</span>}
          </button>
          <button
            className="kind"
            aria-pressed={deep?.scope === "below" || deep?.scope === "content"}
            onClick={() => startDeep(isContent(deep?.scope) ? "content" : "below")}
            title="하위 폴더까지 찾기 (Shift+Enter)"
          >
            <span className="long">하위 폴더까지</span>
            <span className="short">하위</span>
            {(deep?.scope === "below" || deep?.scope === "content") && deep.items && <span className="kind-n">{rows.length}</span>}
          </button>
          <button
            className="kind"
            aria-pressed={isAll(deep?.scope)}
            onClick={() => startDeep(isContent(deep?.scope) ? "allContent" : "all")}
            title="모든 고정 드라이브에서 찾기 (Alt+Enter) · NAS 제외"
          >
            <span className="long">모든 드라이브</span>
            <span className="short">전체</span>
            {isAll(deep?.scope) && deep?.items && <span className="kind-n">{rows.length}</span>}
          </button>
          <button
            className="kind"
            aria-pressed={isContent(deep?.scope)}
            onClick={toggleContent}
            title="문서 본문까지 찾기 (Ctrl+Enter) · hwpx · docx · pptx · xlsx · pdf · txt · md"
          >
            <span className="long">문서 본문까지</span>
            <span className="short">본문</span>
          </button>
          {/* 2026.11.24 : Tab 으로 범위를 돌리는 줄 몰랐다 (사용자 지적) — 마우스를 올려야 보이는 title 말고 늘 보이게 */}
          <kbd className="scope-key" title="Tab · Shift+Tab: 범위 바꾸기">Tab</kbd>
        </span>
      )}
      <span className="filter-box">
      <input
        ref={filterRef}
        className={"filter" + (deep ? " deep" : "")}
        value={filter}
        placeholder={isFind(deep?.scope) ? `${FIND_LABEL[deep!.scope as FindScope]} 찾기` : deep ? "결과 안에서 찾기" : "찾기"}
        aria-label={isFind(deep?.scope) ? `${FIND_LABEL[deep!.scope as FindScope]} 찾기` : deep ? "결과 안에서 찾기" : "이 폴더에서 찾기"}
        aria-keyshortcuts="Control+F"
        title={
          "Ctrl+F: 이 폴더에서 찾기\nTab · Shift+Tab: 범위 바꾸기 (이 폴더 → 하위 폴더까지 → 모든 드라이브)\n" +
          "Shift+Enter: 하위 폴더까지 · Alt+Enter: 모든 드라이브 · Ctrl+Enter: 문서 본문까지 켜고 끄기\n" +
          "조건: 수정:오늘 · 수정:3일 · 수정:>30일 · 크기:>10MB · 확장자:pdf · 종류:문서 · 색:빨강 · 메모:있음 · -제외할말"
        }
        spellCheck={false}
        onChange={(e) => setFilter(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Escape") {
            // 모아 보기 안에서 추리던 말만 지운다 — 한 번에 모아 보기까지 닫으면 스마트 폴더를 다시 눌러야 한다
            const keep = !!deep && !isFind(deep.scope) && !!filter;
            setFilter("");
            if (!keep) {
              setDeep(null);
              (e.target as HTMLInputElement).blur();
            }
          }
          // 2026.11.13 : Ctrl+Enter 는 켜기 → 켜고 끄기 · Shift / Alt+Enter 는 켜 둔 본문 찾기를 끄지 않는다 (범위 단추와 같게)
          // 2026.11.25 : 모아 보기(스마트 폴더 · 색 표시 · 새 파일) 안에서는 Enter 와 같다 — 결과 안을 추리던 말로 앞 폴더 하위를 찾으며 모아 보기가 닫혔다
          const ranged = !deep || isFind(deep.scope);
          if (e.key === "Tab" && !e.ctrlKey && !e.altKey && canCycle()) {
            e.preventDefault();
            cycleScope(e.shiftKey ? -1 : 1);
          } else if (e.key === "Enter" && e.shiftKey && ranged) {
            e.preventDefault();
            startDeep(isContent(deep?.scope) ? "content" : "below");
          } else if (e.key === "Enter" && e.ctrlKey && ranged) {
            e.preventDefault();
            toggleContent();
          } else if (e.key === "Enter" && e.altKey && ranged) {
            e.preventDefault();
            startDeep(isContent(deep?.scope) ? "allContent" : "all");
          } else if (e.key === "Enter" || e.key === "ArrowDown") {
            (e.target as HTMLInputElement).blur();
            if (nav[0]) selectOnly(nav[0].e.path);
          }
        }}
      />
      {/* 2026.11.24 : 제목 줄 「Ctrl+K」처럼 단축키를 칸 안에 적는다 (사용자 요청). 적기 시작하거나 칸에 들어가면 걷힌다 */}
      {!filter && <kbd className="filter-key">Ctrl+F</kbd>}
      {filter && (
        <button
          className="filter-clear"
          aria-label="찾는 말 지우기"
          title="지우기 (Esc)"
          onClick={() => {
            // Esc 와 같게 범위까지 거둔다 — 말만 지우면 하위 폴더 · 드라이브 찾기가 빈 말로 남는다. 모아 보기 안에서 추린 말이면 말만
            setFilter("");
            if (!deep || isFind(deep.scope)) setDeep(null);
            filterRef.current?.focus();
          }}
        >
          ×
        </button>
      )}
      {finding && (
        <button className="save-smart" onClick={saveSmart} title="스마트 폴더로 저장">
          저장
        </button>
      )}
      </span>
      <button
        className="icon-btn qb-btn"
        aria-label="찾기 조건 고르기"
        aria-expanded={qbFrom != null}
        title="찾기 조건 (수정일 · 크기 · 종류 · 색 · 메모)"
        onClick={() => setQbFrom((v) => (v == null ? filter : null))}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 4h12M4.5 8h7M7 12h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      </button>
      {qbFrom != null && (
        <QueryBuilder
          initial={qbFrom}
          kinds={p.view.kinds}
          onChange={setFilter}
          onClose={() => {
            setQbFrom(null);
            filterRef.current?.focus();
          }}
        />
      )}
    </>
  );

  const selBytes = selectedEntries.reduce((n, e) => n + (e.isDir ? (dirSizes.get(norm(e.path))?.bytes ?? 0) : e.size), 0);
  const stacked = rows.filter((r) => r.kind === "entry" && r.depth === 0 && r.hiddenCount != null).length;

  /** 판 글자 단추 — 「v4 11-13 · 4판」. 누르면 판 목록 창. 줄 고르기 · 끌기가 먼저 받지 않게 누르기를 여기서 멈춘다.
   *  2026.11.13 : 날짜 축 위 점(판 눈금 EditionTicks)을 걷고 글자로 (사용자 요청 — 점의 자리 · 모양을 읽는 법을 따로 배워야 했고,
   *    목록에서 판단에 쓰이지 않았다). 언제 · 어디에 있는 판인지는 누르면 뜨는 판 목록이 말한다. */
  const verButton = (g: DocGroup, label: ReactNode, cls: string) => (
    <button
      className={"ver-btn " + cls}
      title={`판 ${editionCount(g)}개 · 판 목록 보기`}
      onMouseDown={(ev) => ev.stopPropagation()}
      onDoubleClick={(ev) => ev.stopPropagation()}
      onClick={(ev) => {
        const b = ev.currentTarget.getBoundingClientRect();
        setEdList((cur) => (cur?.key === g.key ? null : { x: b.left - 8, y: b.bottom + 4, key: g.key }));
      }}
    >
      {label}
      <span className="ver-n"> · {editionCount(g)}판</span>
    </button>
  );
  const edGroup = edList ? groups.find((g) => g.key === edList.key) : undefined;
  const asEntry = (f: DocFile): Entry => ({ name: f.name, path: f.path, isDir: false, size: f.size, modified: f.modified, attrs: 0, ext: f.parsed.ext, kind: "" });

  // ───────── 보기 옆 파일 목록 ─────────
  // 2026.11.25 : 사용자 요청. 보기를 연 채 왼쪽에 이 폴더의 파일만 이름으로 늘어놓고, 누르거나 ↑↓ 로 그 파일을 바로 본다.
  // 목록 자리에 그대로 남겨 좁힌다(보기는 오른쪽) — 방금 누른 줄이 제자리에 있어 눈이 끊기지 않고, 왼쪽 열 → 목록 → 내용 차례가 된다.
  // 경로 줄 · 거르기 · 폴더는 두지 않는다 — 이 폴더 안에서 고르기만 한다. 차례 · 숨김 · 거르기는 큰 목록(nav)과 같다.
  const stripRef = useRef<HTMLDivElement>(null);
  const stripFiles = useMemo(() => nav.map((r) => r.e).filter((e) => !e.isDir), [nav]);
  /** 목록에서 고른 파일을 본다 — 보던 글은 먼저 쓴다(겹침을 묻는 중이면 그대로 둔다). 볼 수 없는 꼴은 고르기만. */
  const stripPick = (e: Entry) => {
    if (!viewKind(e.ext) || (viewing && samePath(viewing.path, e.path))) return;
    void viewerGuard.current().then((ok) => {
      if (!ok) return;
      setViewing(e);
      selectOnly(e.path);
    });
  };
  const stripKey = (ev: React.KeyboardEvent) => {
    const can = stripFiles.filter((e) => viewKind(e.ext));
    const i = viewing ? can.findIndex((e) => samePath(e.path, viewing.path)) : -1;
    const to = ev.key === "ArrowDown" ? can[i + 1] : ev.key === "ArrowUp" ? can[i - 1] : ev.key === "Home" ? can[0] : ev.key === "End" ? can[can.length - 1] : undefined;
    if (!to) return;
    ev.preventDefault();
    ev.stopPropagation();
    stripPick(to);
  };
  // 지금 보는 파일이 목록 밖으로 나가 있으면 보이게 굴린다 (그림 ←/→ 로 넘겨도 따라온다)
  useEffect(() => {
    stripRef.current?.querySelector(".view-strip-item.cur")?.scrollIntoView({ block: "nearest" });
  }, [viewing?.path, p.view.viewStrip]);
  const viewStrip = () => (
    <aside className="view-strip" aria-label="이 폴더의 파일">
      <div className="view-strip-head">
        <span className="view-strip-count">파일 {stripFiles.length}개</span>
        <button className="view-strip-x" onClick={() => p.setView((v) => ({ ...v, viewStrip: false }))} aria-label="파일 목록 닫기" title="파일 목록 닫기 · 머리의 「목록」으로 다시 연다">
          ×
        </button>
      </div>
      <div className="view-strip-list" ref={stripRef} role="listbox" aria-label="파일 · ↑↓ 로 넘기며 보기" tabIndex={0} onKeyDown={stripKey}>
        {stripFiles.map((e) => {
          const cur = !!viewing && samePath(viewing.path, e.path);
          const can = !!viewKind(e.ext);
          const ext = e.ext ? `.${e.ext}` : "";
          return (
            <div
              key={e.path}
              role="option"
              aria-selected={cur}
              aria-disabled={!can}
              className={"view-strip-item" + (cur ? " cur" : "") + (can ? "" : " off")}
              title={can ? e.name : `${e.name} · 앱 안 보기 없음 · 두 번 눌러 기본 앱으로`}
              onClick={() => stripPick(e)}
              onDoubleClick={() => !can && openEntries([e])}
            >
              {rowIcon(e)}
              <span className="view-strip-name">
                {ext ? e.name.slice(0, -ext.length) : e.name}
                {ext && <span className="ext">{ext}</span>}
              </span>
            </div>
          );
        })}
      </div>
    </aside>
  );

  /** 줄의 16px 그림 — 아이콘 설정(셸 · filedesk · 팩)대로. 목록 줄과 보기 옆 파일 목록이 같이 쓴다. */
  const rowIcon = (e: Entry, faint = false) =>
    p.view.icons === "pack" && !faint && packIconUrl(e) ? (
      <img src={packIconUrl(e)!} width={16} height={16} alt="" draggable={false} />
    ) : e.isDir ? (
      <FolderGlyph faint={faint} />
    ) : p.view.icons !== "shell" ? (
      <DocGlyph ext={e.ext} path={e.path} />
    ) : (
      <ShortcutMark ext={e.ext} size={16}>
        <img src={iconUrl(e)} width={16} height={16} alt="" draggable={false} loading="lazy" />
      </ShortcutMark>
    );

  const entryRow = (r: EntryRow, start: number, index: number) => {
    const e = r.e;
    const selected = sel.has(e.path);
    // 이웃 줄도 골랐으면 맞닿은 쪽 모서리를 각지게 — 줄마다 둥글면 여러 줄을 골랐을 때 테두리가 울퉁불퉁해진다
    const selAt = (i: number) => {
      const n = rows[i];
      return n?.kind === "entry" && sel.has(n.e.path);
    };
    // 타일 폴더의 새 항목이 이어져도 같게 — 옅은 바탕이 한 덩어리로 보인다
    const newAt = (i: number) => {
      const n = rows[i];
      return n?.kind === "entry" && isNew(n.e);
    };
    const newHere = isNew(e);
    const joinUp = selected && selAt(index - 1);
    const joinDown = selected && selAt(index + 1);
    const g = r.group;
    const isStack = r.depth === 0 && r.hiddenCount != null && !!g;
    const isOpen = isStack && !!g && open.has(g.key);
    const [stem, ext] = splitName(e.name, e.isDir);
    const parsed = g?.files.find((f) => samePath(f.path, e.path))?.parsed;
    const parsedVer = parsed?.version ?? [];
    // 판이 쌓인 문서 줄은 문서 이름으로 부른다 — 판 · 날짜는 「판」 열에 있으니 파일 이름에서 되풀이하지 않는다. 온전한 이름은 title · 펼친 줄에.
    const shown = isStack && g ? g.title : stem;
    const docDate = parsed?.date ? `${parsed.date.slice(4, 6)}-${parsed.date.slice(6, 8)}` : "";
    const isHistDir = p.view.editions && e.isDir && e.name === "이전판";
    const memo = memoOf(e.path);
    const color = colorOf(e.path);
    const fresh = r.depth === 1 && !!g && justOpened?.key === g.key && Date.now() - justOpened.at < 400;
    return (
      <div
        key={e.path}
        role="row"
        aria-selected={selected}
        aria-level={r.depth + 1}
        aria-expanded={isStack ? isOpen : undefined}
        className={
          "row" +
          (selected ? " selected" : "") +
          (joinUp ? " join-up" : "") +
          (joinDown ? " join-down" : "") +
          (focus === e.path ? " focused" : "") +
          (r.depth ? " sub" : "") +
          (isOpen ? " open" : "") +
          (fresh ? " appear" : "") +
          (newHere ? " is-new" + (newAt(index - 1) ? " new-up" : "") + (newAt(index + 1) ? " new-down" : "") : "")
        }
        style={{ transform: `translateY(${start}px)` }}
        data-path={e.path}
        data-drop={e.isDir ? e.path : undefined}
        onMouseDown={(ev) => onRowDown(ev, e)}
        onDoubleClick={(ev) => onRowDouble(ev, e)}
        onContextMenu={(ev) => {
          ev.stopPropagation();
          itemMenu(e, { x: ev.clientX, y: ev.clientY }, ev.shiftKey);
        }}
      >
        <span className="cell name" role="gridcell">
          {isStack && g ? (
            <button className="twisty" aria-label={isOpen ? "판 접기" : "판 펼치기"} onClick={() => toggleOpen(g.key)}>
              <Chevron open={isOpen} />
            </button>
          ) : (
            <span className="twisty-space" />
          )}
          {withOverlay(e, 16, rowIcon(e, isHistDir))}
          {renaming === e.path ? (
            <RenameInput entry={e} onCommit={(v) => commitRename(e, v)} onCancel={() => setRenaming(null)} />
          ) : (
            <span
              className={"label" + (e.isDir ? " dir" : "") + (isHistDir || e.attrs & 0x2 ? " faint" : "")}
              title={e.name}
            >
              {shown}
              {ext && <span className="ext">{ext}</span>}
            </span>
          )}
          <TagDot color={color} />
          {/* 본문 찾기의 맞은 글 — 무엇이 맞았나가 판단 근거라 이름 바로 곁에, 찾는 말은 굵게 */}
          {r.snip && (
            <span className="snip" title={r.snip}>
              {markTerms(r.snip, spec?.terms ?? [])}
            </span>
          )}
          {memo ? (
            <button
              className={"memo" + (memo.includes("\n") ? " more" : "")}
              aria-label={`메모: ${memo}`}
              onClick={() => setMemoing(e.path)}
              onMouseEnter={(ev) => memoHover(ev, memo)}
              onMouseLeave={memoLeave}
            >
              {memo.split("\n")[0]}
            </button>
          ) : (
            renaming !== e.path && (
              <button className="memo-add" title="메모 붙이기 (Ctrl+M)" aria-label={`${e.name} 메모 붙이기`} onClick={() => setMemoing(e.path)}>
                메모
              </button>
            )
          )}
          {renaming !== e.path && (
            <button
              className="tag-add"
              title="색 표시 (Alt+1~7 · Alt+0 지우기)"
              aria-label={`${e.name} 색 표시`}
              onClick={(ev) => {
                const paths = sel.has(e.path) ? selectedPaths() : [e.path];
                const b = (ev.currentTarget as HTMLElement).getBoundingClientRect();
                setTagMenu({ x: b.left, y: b.bottom + 4, paths });
              }}
            >
              색
            </button>
          )}
          {/* 2026.11.20 : 사용자 요청. 자리가 길면 이름이 잘렸다 — 이제 자리가 먼저 줄고, 앞을 줄여 가까운 폴더가 남는다.
              이름 칸 오른쪽 끝에 붙여 줄마다 같은 세로선에 선다 — 어느 폴더 것인지 위아래로 훑어 견준다 (styles.css 「.row .where」).
              메모 · 색 단추보다 뒤에 둔다 — 마우스를 올려 단추가 나타나도 자리가 옆으로 밀리지 않게 */}
          {r.where && (
            <span className="where" title={parentOf(e.path) ?? ""}>
              <bdi>{r.where}</bdi>
            </span>
          )}
        </span>
        {colOn("ver") && (
          <span className="cell ver" role="gridcell">
            {isStack && g ? (
              verButton(
                g,
                <>
                  {verLabel(parsedVer)}
                  {docDate && <span className="doc-date"> {docDate}</span>}
                </>,
                "ver-text",
              )
            ) : (
              <span className="ver-text">{verLabel(parsedVer)}</span>
            )}
          </span>
        )}
        {colOn("date") && (
          <span className="cell date" role="gridcell" title={formatDate(e.modified)}>
            {fitDate(e.modified, dateFit)}
          </span>
        )}
        {colOn("kind") && (
          <span className="cell kind" role="gridcell" title={e.kind}>
            {kindLabel(kindOf(e))}
          </span>
        )}
        {colOn("size") && (
          <span className={"cell size" + (e.isDir && dirSizes.get(norm(e.path))?.partial ? " partial" : "")} role="gridcell" title={sizeTitle(e)}>
            {sizeText(e)}
          </span>
        )}
      </div>
    );
  };

  /** 격자 칸 그림 주소 — 큰 셸 아이콘(`i:`), 그림 · pdf · 영상은 미리보기(`t:`, 고친 때가 바뀌면 다시 받는다). */
  const bigIconUrl = (e: Entry, px: number, thumb: boolean) =>
    `http://fdicon.localhost/${encodeURIComponent(`${thumb ? "t" : "i"}:${px}:${e.path}`)}${thumb ? `?m=${e.modified}` : ""}`;

  /** 격자 칸 하나 — 목록 줄과 같은 고르기 · 끌기 · 메뉴 · 메모. 판이 쌓인 문서는 이름 밑에 판 눈금, 판 규칙이 어긋나면 판 글자가 경고색. */
  const tile = (r: EntryRow, style: React.CSSProperties) => {
    const e = r.e;
    const selected = sel.has(e.path);
    const g = r.group;
    const isStack = r.depth === 0 && r.hiddenCount != null && !!g;
    const [stem, ext] = splitName(e.name, e.isDir);
    const parsed = g?.files.find((f) => samePath(f.path, e.path))?.parsed;
    const title = isStack && g ? g.title : stem;
    const memo = memoOf(e.path);
    const color = colorOf(e.path);
    const iconPx = TILE[p.view.size].icon;
    const px = Math.round(iconPx * (window.devicePixelRatio || 1));
    const thumb = p.view.thumbs && !e.isDir && canThumb(e.ext);
    const hist = p.view.editions && e.isDir && e.name === "이전판";
    const issue = !!g && g.issues.length > 0 && issueLead.has(norm(e.path));
    return (
      <div
        key={e.path}
        role="gridcell"
        aria-selected={selected}
        className={"tile" + (selected ? " selected" : "") + (focus === e.path ? " focused" : "") + (isNew(e) ? " is-new" : "")}
        style={style}
        data-path={e.path}
        data-drop={e.isDir ? e.path : undefined}
        // 2026.11.17 : 이름 펼치기를 켜면 title 말풍선을 떼어 같은 이름이 두 번 뜨지 않게 한다
        title={p.view.namePeek ? undefined : e.name}
        onMouseEnter={p.view.namePeek ? namePeekOn : undefined}
        onMouseLeave={p.view.namePeek ? namePeekOff : undefined}
        onMouseDown={(ev) => onRowDown(ev, e)}
        onDoubleClick={(ev) => onRowDouble(ev, e)}
        onContextMenu={(ev) => {
          ev.stopPropagation();
          itemMenu(e, { x: ev.clientX, y: ev.clientY }, ev.shiftKey);
        }}
      >
        <div className="tile-pic" style={{ height: iconPx }}>
          {p.view.icons === "pack" && !hist && !thumb && packIconUrl(e) ? (
            <img src={packIconUrl(e)!} alt="" draggable={false} style={{ width: iconPx, height: iconPx, objectFit: "contain" }} />
          ) : e.isDir ? (
            // 2026.11.12 : 셸 아이콘 설정에서도 폴더는 목록과 같은 filedesk 그림으로 — 보기를 바꾸면 같은 폴더가 회색 ↔ 노란 셸 그림으로 얼굴이 바뀌었다
            <FolderGlyph size={iconPx} faint={hist} />
          ) : !e.isDir && p.view.icons !== "shell" && !thumb ? (
            <DocGlyph ext={e.ext} path={e.path} size={iconPx} />
          ) : thumb ? (
            <TileThumb
              key={bigIconUrl(e, px, true)}
              src={bigIconUrl(e, px, true)}
              px={iconPx}
              fallback={
                p.view.icons !== "shell" ? (
                  <DocGlyph ext={e.ext} path={e.path} size={iconPx} />
                ) : (
                  <ShortcutMark ext={e.ext} size={iconPx}>
                    <img src={bigIconUrl(e, px, false)} alt="" draggable={false} style={{ maxWidth: iconPx, maxHeight: iconPx }} />
                  </ShortcutMark>
                )
              }
            />
          ) : (
            <ShortcutMark ext={e.ext} size={iconPx}>
              <img src={bigIconUrl(e, px, false)} alt="" draggable={false} loading="lazy" style={{ maxWidth: iconPx, maxHeight: iconPx }} />
            </ShortcutMark>
          )}
          {overlays.has(norm(e.path)) && (
            <img className="ovl" src={overlayUrl(overlays.get(norm(e.path))!, iconPx)} width={iconPx} height={iconPx} alt="" draggable={false} />
          )}
        </div>
        <div className="tile-name">
          {renaming === e.path ? (
            <RenameInput entry={e} onCommit={(v) => commitRename(e, v)} onCancel={() => setRenaming(null)} />
          ) : (
            <span className={"tile-label" + (e.isDir ? " dir" : "")}>
              <TagDot color={color} />
              {title}
              {ext && <span className="ext">{ext}</span>}
            </span>
          )}
        </div>
        {/* 2026.11.12 : 그림 위 「N판」 · 「!」 배지 → 목록과 같은 판 글자. 문제가 있으면 판 글자를 경고색으로 하고,
            무엇이 어긋났는지와 고칠 동작은 문제 문서 처리함(IssueInbox)이 말한다. 2026.11.13 : 판 눈금(점)을 걷었다 */}
        <div className="tile-meta">
          {parsed && parsed.version.length > 0 &&
            (isStack && g ? (
              verButton(g, verLabel(parsed.version), "tile-ver" + (issue ? " warn" : ""))
            ) : (
              <span className={"tile-ver" + (issue ? " warn" : "")} title={issue && g ? g.issues.join("\n") : undefined}>
                {verLabel(parsed.version)}
              </span>
            ))}
          {memo ? (
            <button className="tile-memo" onClick={() => setMemoing(e.path)} onMouseEnter={(ev) => memoHover(ev, memo)} onMouseLeave={memoLeave}>
              {memo.split("\n")[0]}
            </button>
          ) : (
            sizeText(e, false) && (
              <span className="muted" title={sizeTitle(e)}>
                {sizeText(e, false)}
              </span>
            )
          )}
        </div>
      </div>
    );
  };

  const editionRow = (r: EditionRow, start: number) => {
    const g = r.group;
    const pl = plan?.key === g.key && plan.kind === "edition" ? plan.plan : null;
    const latest = g.files.find((f) => samePath(f.path, r.source.path));
    const canEdition = !!latest && latest.parsed.version.length > 0 && latest.parsed.date !== "";
    return (
      <div key={`#${g.key}`} className="row sub edition" style={{ transform: `translateY(${start}px)` }}>
        <span className="edition-line">
          {pl ? (
            <>
              <span className="muted">→</span>
              <b>{pl.newName}</b>
              <span className="muted" title={pl.retire.join("\n")}>· 「이전판」 폴더로 옮김: {pl.retire.map(baseName).join(" · ")}</span>
              <button className="act primary" onClick={() => doEdition(r.source)}>
                새 판 내기
              </button>
              <button className="act" onClick={() => setPlan(null)}>
                취소
              </button>
            </>
          ) : (
            <>
              {canEdition ? (
                <button
                  className="act"
                  onClick={() => askEdition(g, r.source)}
                  title="최신판을 다음 판 · 오늘 날짜로 복사 · 지난 판은 「이전판」 폴더로 이동"
                >
                  새 판…
                </button>
              ) : (
                <span className="muted">「문서명_v판_날짜」 형식이 아니라 새 판을 낼 수 없음</span>
              )}
            </>
          )}
        </span>
      </div>
    );
  };

  /** 문제 줄 — 무엇이 어긋났나, 그리고 곁에 고칠 동작. 앱이 고칠 수 있는 것(같은 자리에 남은 지난 판)만 동작을 주고, 나머지는 펼쳐 보게 한다. */
  const issueRow = (r: IssueRow, start: number) => (
    <div key={`!${r.group.key}`} className="row issue-line" style={{ transform: `translateY(${start}px)` }}>
      {issueBody(r)}
    </div>
  );

  /** 문제 문장 + 고칠 동작 — 목록의 문제 줄. */
  const issueBody = (r: IssueRow) => {
    const g = r.group;
    const files = plan?.key === g.key && plan.kind === "retire" ? plan.files : null;
    const stale = staleCount(g);
    return (
        <span className="edition-line">
          {files ? (
            <>
              <span className="issue-text">「이전판」 폴더로 옮김: {files.map(baseName).join(" · ")}</span>
              <button className="act primary" onClick={() => doRetire(g)}>
                옮기기
              </button>
              <button className="act" onClick={() => setPlan(null)}>
                취소
              </button>
            </>
          ) : (
            <>
              <span className="issue-text" title={g.issues.join("\n")}>
                {issueText(g, baseName(path)).join(" · ")}
              </span>
              {stale > 0 ? (
                <button className="act" onClick={() => askRetire(g)}>
                  「이전판」 폴더로 옮기기
                </button>
              ) : (
                r.stack &&
                !open.has(g.key) && (
                  <button className="act" onClick={() => toggleOpen(g.key)}>
                    펼쳐 보기
                  </button>
                )
              )}
            </>
          )}
        </span>
    );
  };

  return (
    <section
      ref={sectionRef}
      className={"pane" + (p.box ? ` in-split${p.active ? " focused-pane" : ""}` : "") + (isGrid ? " grid-mode" : "")}
      hidden={!p.visible}
      aria-label={path}
      data-resizing={resizing ?? undefined}
      style={{ ["--cols" as string]: colsTemplate, ["--cols-narrow" as string]: narrowCols, ["--cols-tight" as string]: tightCols, ["--cols-least" as string]: leastCols, ...p.box }}
      onMouseDownCapture={p.onFocusPane}
    >
      <AddressBar
        ref={addrRef}
        path={path}
        virtual={virtualAt}
        canBack={!!virtualAt || p.tab.back.length > 0}
        canFwd={p.tab.fwd.length > 0}
        canUp={!!virtualAt || parentOf(path) != null}
        // 모아 보기 중의 뒤로 · 위로는 모아 보기를 끝내고 보던 폴더로 — 탐색기의 검색 결과와 같다
        onBack={virtualAt ? virtualAt.onExit : p.onBack}
        onFwd={p.onFwd}
        onUp={virtualAt ? virtualAt.onExit : up}
        onCrumbMenu={(e, at) =>
          setCtx({
            x: e.clientX,
            y: e.clientY,
            label: baseName(at) || at,
            items: [
              { label: "열기", strong: true, run: () => (virtualAt ? virtualAt.onExit() : p.onGo(at)) },
              { label: "새 탭에서 열기", run: () => p.onOpenTab(at) },
              { label: "경로 복사", run: () => copyPaths([at]) },
              "sep",
              { label: "즐겨찾기에 추가", hint: "Ctrl+D", run: () => p.onPin([{ path: at, isDir: true }]) },
            ],
          })
        }
        onSubmit={go}
        right={right}
      />
      {msg && (
        <div className={"msg" + (msg.tone ? ` ${msg.tone}` : "")} role={msg.actions ? "alertdialog" : "status"}>
          <span>{msg.text}</span>
          {msg.actions?.map((a) => (
            <button key={a.label} className={"act" + (a.primary ? " primary" : "")} onClick={a.run}>
              {a.label}
            </button>
          ))}
        </div>
      )}
      {(deep || kind || colorOnly || issueLead.size > 0 || kindCounts.size > 1 || colorCounts.size > 0 || filter.trim()) && (
        <div className="kinds" role="toolbar" aria-label="문제 · 조건 · 종류 · 색으로 거르기">
          {/* 문제 문서는 이 폴더의 문서 묶음으로 센다 — 다른 곳을 모아 보는 동안(찾기 · 스마트 폴더 · 색)에는 그 결과와 상관이 없어 뺀다 */}
          {issueLead.size > 0 && !deep && (
            <button className="issue-chip" aria-haspopup="dialog" onClick={() => setInbox(true)} title="문제 문서 처리함">
              문제 문서 {issueLead.size}개
            </button>
          )}
          {deep && (
            <span
              className="deep-tag"
              title={[
                deep.scope === "tag" ? "모든 폴더" : deep.scope === "recent" ? "다운로드 · 바탕화면의 새 파일" : deep.scope === "smart" ? (deep.smart?.q ?? "") : isAll(deep.scope) ? "모든 고정 드라이브" : path,
                sourceLabel(deep.info),
              ]
                .filter(Boolean)
                .join("\n")}
            >
              {deep.scope === "recent" ? (
                <>새 파일: 다운로드 · 바탕화면 · {deep.q}</>
              ) : deep.scope === "tag" ? (
                <>
                  <TagDot color={deep.color} /> {deep.q} 표시: 모든 폴더
                </>
              ) : deep.scope === "smart" ? (
                // 2026.11.12 : 이름 옆 「고치기」 단추를 걷고 이름 자체를 누르게 한다 — 칩 안에 글자 단추가 또 서면 칩이 둘로 갈라져 보인다.
                deep.smart ? (
                  <button
                    className="deep-name"
                    title={`${deep.smart.q}\n클릭: 편집`}
                    onClick={() => window.dispatchEvent(new CustomEvent("fd:smart-edit", { detail: deep.smart }))}
                  >
                    스마트 폴더: {deep.q}
                  </button>
                ) : (
                  <>스마트 폴더: {deep.q}</>
                )
              ) : (
                <>
                  {FIND_LABEL[deep.scope as FindScope]} 「{deep.q}」
                </>
              )}
              {deep.info && <span className="deep-src">{sourceLabel(deep.info)}</span>}
              <button className="kind-x" aria-label="모아 보기 끝내기" title="이 폴더로 돌아가기 (Esc)" onClick={() => setDeep(null)}>
                ×
              </button>
            </span>
          )}
          {/* 설정 「찾기에서 제외할 확장자」로 빠진 것 — 범위 칩 바로 곁. 누르면 이번 찾기에서만 다시 보인다.
              2026.11.20 : 바닥 줄 단추 → 여기. 눈이 찾기 칸에 있는 동안 「빠진 것이 있다」를 놓쳐 「없다」로 잘못 알 수 있었다.
              빠진 동안은 점선 테두리(덜 보인다), 다시 보이는 동안은 실선 — 색이 아니라 모양으로 가른다 */}
          {skipExts.length > 0 && (
            <button
              className={"skip-chip" + (skipOff ? " shown" : "")}
              aria-pressed={skipOff}
              onClick={() => setSkipOff((v) => !v)}
              title={skipOff ? "다시 제외 · 설정 › 목록 › 찾기에서 제외할 확장자" : "이번 찾기에서 보기 · 설정 › 목록 › 찾기에서 제외할 확장자"}
            >
              {skipExts.slice(0, 2).join(" · ")}
              {skipExts.length > 2 && ` 외 ${skipExts.length - 2}`}
              {skipOff ? " 보이는 중" : ` ${skippedCount.toLocaleString("ko-KR")}개 제외`}
            </button>
          )}
          {/* 조건 칩 — 찾기 칸의 `열쇠:값` 을 읽는 말로. × 로 그 조건만 뗀다 */}
          {spec?.chips.map((c) => (
            <span key={c.raw} className="cond-chip" title={c.raw}>
              {c.label}
              <button className="kind-x" aria-label={`「${c.label}」 조건 떼기`} onClick={() => setFilter((f) => removeToken(f, c.raw))}>
                ×
              </button>
            </span>
          ))}
          {spec?.errors.map((e) => (
            <span key={e} className="cond-chip warn" role="alert">
              {e}
            </span>
          ))}
          {kindOrder().filter((k) => kindCounts.has(k) || kind === k).map((k) => (
            <button key={k} className="kind" aria-pressed={kind === k} onClick={() => setKind((v) => (v === k ? null : k))}>
              {k !== "folder" && k !== "other" && <span className="kind-dot" style={{ background: kindColor(k) }} aria-hidden="true" />}
              {kindLabel(k)} <span className="kind-n">{kindCounts.get(k) ?? 0}</span>
            </button>
          ))}
          {deep?.scope !== "tag" && TAG_COLORS.filter((c) => colorCounts.has(c) || colorOnly === c).map((c) => (
            <button
              key={c}
              className="kind kind-color"
              aria-pressed={colorOnly === c}
              title={`${TAG_LABEL[c]} 표시만`}
              onClick={() => setColorOnly((v) => (v === c ? null : c))}
            >
              <TagDot color={c} /> <span className="kind-n">{colorCounts.get(c) ?? 0}</span>
            </button>
          ))}
          {/* 2026.11.25 : 모아 보기 안에서도 — 찾기 칸에 조건을 적으면 결과 안을 추리는데(rows 의 within) 고르는 단추만 숨어 있었다 */}
          <span className="preset-wrap">
            <button className="kind" aria-expanded={presetOpen} title="조건 추가" onClick={() => setPresetOpen((v) => !v)}>
              ＋ 조건
            </button>
            {presetOpen && (
              <span className="preset-menu" role="menu" onMouseLeave={() => setPresetOpen(false)}>
                {[...new Set(PRESETS.map((x) => x.group))].map((g) => (
                  <span key={g} className="preset-group">
                    <span className="preset-head">{g}</span>
                    {PRESETS.filter((x) => x.group === g).map((x) => (
                      <button
                        key={x.token}
                        role="menuitem"
                        title={x.token}
                        onClick={() => {
                          setFilter((f) => `${f.trim()} ${x.token}`.trim());
                          setPresetOpen(false);
                          filterRef.current?.focus();
                        }}
                      >
                        {x.label}
                      </button>
                    ))}
                  </span>
                ))}
                {/* 2026.11.13 : 자주 쓰는 조건만 여기 둔다. 날짜 범위 · 확장자 · 뺄 말은 오른쪽 위 「찾기 조건」 판에 있는데,
                    두 곳이 이어지지 않아 여기서 찾다 막혔다. 판으로 가는 문을 같은 메뉴 안에 둔다 */}
                <span className="preset-group">
                  <span className="preset-head">더</span>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setPresetOpen(false);
                      setQbFrom(filter);
                    }}
                  >
                    찾기 조건 판…
                  </button>
                </span>
              </span>
            )}
          </span>
        </div>
      )}
      {/* 열 머리와 목록을 함께 덮는 열 경계선 — 줄마다 그리지 않고 한 번만 (styles.css 「열 경계선」) */}
      <div className="list-area">
      {!isGrid && !error && (
        <div className="col-guides" aria-hidden="true">
          <span className="guide col-0" />
          {colOn("ver") && <span className="guide col-1" />}
          {colOn("date") && <span className="guide col-2" />}
          {colOn("kind") && <span className="guide col-4" />}
          {colOn("size") && <span className="guide col-3" />}
        </div>
      )}
      {/* 2026.11.27 : 사용자 지적 「선은 목록 끝까지 이어지는데 끌리는 건 머리 줄뿐이라 헷갈린다」. 손잡이를 머리 줄에서 빼어
          경계선과 같은 높이의 층에 세운다 — 목록 어느 높이에서 선을 잡아도 끌린다 */}
      {!isGrid && !error && (
        <div className="col-guides col-grips" aria-hidden="true">
          <span className="col-0" />
          {colOn("ver") && grip(1)}
          {colOn("date") && grip(2)}
          {colOn("kind") && grip(4)}
          {colOn("size") && grip(3)}
        </div>
      )}
      {!isGrid && (
        <div
          className="cols"
          role="row"
          onContextMenu={(e) => {
            e.preventDefault();
            setColMenu({ x: e.clientX, y: e.clientY });
          }}
        >
          {header("name", "이름", 0, "", "오른쪽 클릭: 표시할 열 고르기")}
          {colOn("ver") && header(null, "판", 1, "", "최신판 번호 · 날짜 · 판 수 (「이전판」 폴더 포함)")}
          {colOn("date") && header("modified", "수정일", 2)}
          {colOn("kind") && header("kind", "종류", 4)}
          {colOn("size") && header("size", "크기", 3, "right")}
        </div>
      )}
      {isGrid && (
        <div className="grid-sort" role="toolbar" aria-label="정렬">
          {(["name", "modified", "kind", "size"] as SortKey[]).map((k) => (
            <button key={k} className={"col-btn" + (sort.key === k ? " sorted" : "")} onClick={() => pickSort((s) => nextSort(s, k))}>
              {{ name: "이름", modified: "수정일", size: "크기", kind: "종류" }[k]}
              {sort.key === k && <span className="sort-mark">{sort.asc ? "↑" : "↓"}</span>}
            </button>
          ))}
        </div>
      )}
      <div
        ref={scrollRef}
        className={"list" + (p.view.dense ? " dense" : "")}
        role="grid"
        aria-label="파일 목록"
        data-drop={path}
        onMouseDown={(e) => {
          if (!(e.target as HTMLElement).closest("input")) leaveInputs();
          if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("list-inner")) {
            if (!e.ctrlKey) setSel(new Set());
            setFocus(null);
            if (e.button !== 0) return;
            e.preventDefault();
            marq.start(e.clientX, e.clientY, e.ctrlKey ? new Set(sel) : new Set());
          }
        }}
        onContextMenu={(e) => {
          if (!(e.target as HTMLElement).closest(".row")) backgroundMenu({ x: e.clientX, y: e.clientY }, e.shiftKey);
        }}
      >
        {deep && deep.items == null && <div className="busy-line" aria-hidden="true" />}
        {error ? (
          <LoadFailed error={error} path={path} onGo={p.onGo} onRetry={() => load(false)} />
        ) : !deep && entries == null ? (
          // 폴더를 읽는 동안 — 줄 · 칸 모양 자리. 느린 폴더(NAS · 큰 폴더)에서 빈 칸으로 멈춘 듯 보였다 (2026.11.26)
          <Skeleton kind={isGrid ? "grid" : "list"} />
        ) : deep && deep.items == null ? (
          <div className="empty">
            {deep.scope === "recent"
              ? "새 파일을 모으는 중…"
              : deep.scope === "tag"
                ? "색 표시를 모으는 중…"
                : deep.scope === "smart"
                  ? "스마트 폴더를 모으는 중…"
                  : isContent(deep.scope)
                    ? "문서 본문에서 찾는 중…"
                    : isAll(deep.scope)
                      ? "모든 드라이브에서 찾는 중…"
                      : "하위 폴더에서 찾는 중…"}
          </div>
        ) : entries && rows.length === 0 ? (
          <div className="empty">
            {kind || colorOnly ? (
              <>
                {kind ? kindLabel(kind) : ""}
                {kind && colorOnly ? " · " : ""}
                {colorOnly ? `${TAG_LABEL[colorOnly]} 표시` : ""} 항목이 없다
                <button
                  className="act"
                  onClick={() => {
                    setKind(null);
                    setColorOnly(null);
                  }}
                >
                  모두 보기
                </button>
              </>
            ) : deep ? (
              <>
                {deep.scope === "recent"
                  ? `${deep.q} 동안 새 파일 없음`
                  : deep.scope === "tag"
                  ? `${deep.q} 표시한 항목 없음`
                  : deep.scope === "smart"
                  ? (
                    <>
                      결과 없음
                      {deep.smart && (
                        <button className="act" onClick={() => window.dispatchEvent(new CustomEvent("fd:smart-edit", { detail: deep.smart }))}>
                          조건 편집
                        </button>
                      )}
                    </>
                  )
                  : isContent(deep.scope)
                    ? (
                      <button className="act" onClick={() => setFilter("")}>
                        찾는 말 지우기
                      </button>
                    )
                    : (
                      <>
                        <button className="act primary" onClick={() => startDeep(deep.scope === "all" ? "allContent" : "content")}>
                          문서 본문까지 찾기
                        </button>
                        <span className="key">Ctrl+Enter</span>
                      </>
                    )}
              </>
            ) : filter ? (
              // 찾는 말은 칸에, 찾은 수(0)는 범위 단추에 이미 있다 — 여기는 범위를 한 칸 넓히는 다음 동작만 둔다
              <>
                <button className="act primary" onClick={() => startDeep("below")}>
                  하위 폴더까지 찾기
                </button>
                <span className="key">Shift+Enter</span>
              </>
            ) : (
              <>
                빈 폴더
                <button className="act" onClick={newFolder}>
                  새 폴더
                </button>
                <button className="act" onClick={paste}>
                  붙여넣기
                </button>
              </>
            )}
          </div>
        ) : null}
        {isGrid ? (
          <GridView
            key={deep ? `deep:${deep.q}` : path}
            items={nav}
            size={p.view.size}
            scrollEl={scrollRef}
            focusIndex={focus != null ? (navIndex.get(focus) ?? null) : null}
            onCols={(n) => (gridCols.current = n)}
            renderTile={(r, style) => tile(r, style)}
          />
        ) : (
          <div key={deep ? `deep:${deep.q}` : path} className="list-inner" style={{ height: virt.getTotalSize() }}>
            {virt.getVirtualItems().map((v) => {
              const r = rows[v.index];
              return r.kind === "entry" ? entryRow(r, v.start, v.index) : r.kind === "issue" ? issueRow(r, v.start) : editionRow(r, v.start);
            })}
          </div>
        )}
        {marq.box && <div className="marquee" style={{ left: marq.box.x, top: marq.box.y, width: marq.box.w, height: marq.box.h }} aria-hidden="true" />}
      </div>
      </div>
      <footer className="foot">
        <span>
          {deep
            ? deep.items == null
              ? "찾는 중"
              : `${
                  deep.scope === "recent"
                    ? "다운로드 · 바탕화면에서"
                    : deep.scope === "tag"
                      ? "모든 폴더에서"
                      : deep.scope === "smart"
                        ? `「${deep.q}」에서`
                        : isContent(deep.scope)
                          ? "문서 본문에서"
                          : isAll(deep.scope)
                            ? "모든 드라이브에서"
                            : "하위 폴더에서"
                } ${(deep.items.length - skippedCount).toLocaleString("ko-KR")}개${deep.truncated ? " (일부만 표시)" : ""}${deep.info ? ` · ${sourceLabel(deep.info)}` : ""}`
            : entries
              ? `${entries.length.toLocaleString("ko-KR")}개`
              : "읽는 중"}
          {!deep && (filter || kind || colorOnly) && entries ? ` · 보이는 것 ${nav.length.toLocaleString("ko-KR")}` : ""}
        </span>
        {sel.size > 0 && (
          <span>
            {sel.size.toLocaleString("ko-KR")}개 고름{selBytes > 0 ? ` · ${formatBytes(selBytes)}` : ""}
          </span>
        )}
        <SizeLadder view={p.view} setView={(f) => p.zoom(() => stepOf(f(p.view)))} />
        {p.view.editions && (
          <button className="foot-toggle" aria-pressed={fold} onClick={() => setFold((v) => !v)} title="Ctrl+Shift+D">
            {fold ? `판 접음${stacked > 0 ? ` ${stacked}` : ""}` : "판 펼침"}
          </button>
        )}
      </footer>
      {memoing && memoAt && (
        <MemoEditor
          at={memoAt}
          initial={memoOf(memoing) ?? ""}
          onCommit={(v) => commitMemo(memoing, v)}
          onCancel={() => setMemoing(null)}
        />
      )}
      {memoCard && (
        <div className="memo-card" role="tooltip" style={{ left: memoCard.x, top: memoCard.y }}>
          <div className="memo-card-text">{memoCard.text}</div>
          <div className="memo-card-foot muted">눌러서 편집 · Ctrl+M</div>
        </div>
      )}
      {colMenu && (
        <ColumnMenu
          at={colMenu}
          shown={colOn}
          onToggle={toggleCol}
          onReset={resetColWidths}
          onClose={() => setColMenu(null)}
        />
      )}
      {tagMenu && (
        <TagMenu
          x={tagMenu.x}
          y={tagMenu.y}
          current={tagMenu.paths.length === 1 ? colorOf(tagMenu.paths[0]) : null}
          onPick={(c) => applyColor(tagMenu.paths, c)}
          onClose={() => setTagMenu(null)}
        />
      )}
      {ctx && <ContextMenu menu={ctx} onClose={closeCtx} />}
      {inbox && p.view.editions && (
        <IssueInbox
          docs={issueDocs}
          dir={path}
          onRetire={(g) => retireMany([g])}
          onRetireAll={retireMany}
          onShow={showIssue}
          onClose={() => setInbox(false)}
        />
      )}
      {edList && edGroup && (
        <EditionList
          x={edList.x}
          y={edList.y}
          group={edGroup}
          onOpen={(f) => {
            setEdList(null);
            openEntries([asEntry(f)]);
          }}
          onFolder={(f) => {
            setEdList(null);
            const dir = parentOf(f.path);
            if (dir && !samePath(dir, path)) p.onGo(dir);
            else selectOnly(f.path);
          }}
          onClose={() => setEdList(null)}
        />
      )}
      {viewing && p.view.viewStrip && viewStrip()}
      {viewing && (
        // 보기 묶음을 받는 동안 — 이름 줄과 곧 올 보기의 모양을 먼저 그린다 (2026.11.26 · 예전에는 빈 판)
        <Suspense
          fallback={
            <div className={"viewer" + (p.view.viewStrip ? " with-strip" : "")}>
              <div className="viewer-head">
                <span className="viewer-name">{viewing.name}</span>
              </div>
              {viewSkeleton(viewing.ext)}
            </div>
          }
        >
          <Viewer
            target={viewing}
            strip={{ on: p.view.viewStrip, toggle: () => p.setView((v) => ({ ...v, viewStrip: !v.viewStrip })) }}
            direct={{
              on: p.view.directExts.includes(viewing.ext.toLowerCase()),
              toggle: () => {
                const x = viewing.ext.toLowerCase();
                p.setView((v) => ({ ...v, directExts: v.directExts.includes(x) ? v.directExts.filter((y) => y !== x) : [...v.directExts, x] }));
              },
            }}
            siblings={nav.map((r) => r.e)}
            liveModified={entries?.find((x) => samePath(x.path, viewing.path))?.modified}
            active={p.active}
            guardRef={viewerGuard}
            onPick={(t) => {
              setViewing(t);
              if (entries?.some((x) => samePath(x.path, t.path))) selectOnly(t.path);
            }}
            onClose={() => {
              const at = viewing.path;
              setViewing(null);
              if (entries?.some((x) => samePath(x.path, at))) selectOnly(at);
            }}
          />
        </Suspense>
      )}
    </section>
  );
}

/** 격자 칸의 미리보기 — 셸에 미리보기가 없으면(404) 아이콘 설정대로 그린 그림으로 바꾼다.
 *  2026.11.11 : 예전에는 셸이 미리보기 대신 아이콘을 줘서, filedesk 아이콘을 골라도 pdf · 영상은 Windows 아이콘이었다. */
/** 목록을 못 읽었을 때의 안내 — 무슨 일인지 · 어디로 갈지. OS 문장은 맨 아래 작게 (복사해 묻기 좋게).
 *  2026.11.18 : 「~했을 수 있다」 추측 문단을 뺐다 (사용자 지적 · 화면 글을 짧은 명사형으로). */
function LoadFailed({ error, path, onGo, onRetry }: { error: LoadError; path: string; onGo: (p: string) => void; onRetry: () => void }) {
  const up = error.kind === "missing" ? error.near : error.kind === "denied" ? parentOf(path) : null;
  const title =
    error.kind === "missing"
      ? "폴더를 찾을 수 없음"
      : error.kind === "denied"
        ? "폴더를 열 권한 없음"
        : error.kind === "offline"
          ? "위치에 연결할 수 없음"
          : "폴더를 읽을 수 없음";
  return (
    <div className="load-failed" role="alert">
      <FolderGlyph faint size={40} />
      <strong>{title}</strong>
      <code className="lf-path">{path}</code>
      <div className="lf-acts">
        {up && (
          <button className="act primary" onClick={() => onGo(up)}>
            「{baseName(up)}」 열기
          </button>
        )}
        <button className="act" onClick={onRetry}>
          다시 읽기
        </button>
      </div>
      {error.kind === "other" && <small className="lf-os">{error.text}</small>}
    </div>
  );
}

function TileThumb({ src, px, fallback }: { src: string; px: number; fallback: React.ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return <img src={src} alt="" draggable={false} loading="lazy" className="thumb" style={{ maxWidth: px, maxHeight: px }} onError={() => setFailed(true)} />;
}

/** 메모 칸 — 줄 아래에 떠서 여러 줄을 쓴다. Enter · 다른 곳 누르기는 저장, Shift+Enter 는 줄바꿈, Esc 는 그만두기. 비우고 저장하면 메모를 뗀다.
 *  2026.11.11 : 이름 곁 한 줄 칸이었다 — 긴 메모는 보이지도 고치지도 못했다. */
function MemoEditor({ at, initial, onCommit, onCancel }: { at: { x: number; y: number; w: number }; initial: string; onCommit: (v: string) => void; onCancel: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const done = useRef(false);
  const fit = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(220, el.scrollHeight + 2)}px`;
  };
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
    fit();
  }, []);
  const finish = (commit: boolean) => {
    if (done.current) return;
    done.current = true;
    if (commit) onCommit(ref.current?.value ?? initial);
    else onCancel();
  };
  const left = Math.min(at.x, window.innerWidth - at.w - 12);
  const top = Math.min(at.y, window.innerHeight - 160);
  return (
    <div className="memo-editor" style={{ left, top, width: at.w }} onMouseDown={(e) => e.stopPropagation()}>
      <textarea
        ref={ref}
        className="memo-input"
        defaultValue={initial}
        placeholder="메모 (비우면 삭제)"
        spellCheck={false}
        aria-label="메모"
        rows={1}
        onInput={fit}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            finish(true);
          }
          if (e.key === "Escape") finish(false);
        }}
        onBlur={() => finish(true)}
      />
      <div className="memo-editor-foot muted">Enter 저장 · Shift+Enter 줄바꿈 · Esc 취소</div>
    </div>
  );
}

/** 끄고 켤 수 있는 열의 이름 — 열 머리 메뉴 · 빈 곳 메뉴 「표시할 열」의 차례. */
const COL_LABEL: Record<ColKey, string> = { ver: "판", date: "수정일", kind: "종류", size: "크기" };

/** 열 머리 오른쪽 단추 — 보일 열 고르기 · 열 너비 처음대로. */
function ColumnMenu({ at, shown, onToggle, onReset, onClose }: { at: { x: number; y: number }; shown: (c: ColKey) => boolean; onToggle: (c: ColKey) => void; onReset: () => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector("button")?.focus();
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && onClose();
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("mousedown", away, true);
    window.addEventListener("keydown", esc, true);
    return () => {
      window.removeEventListener("mousedown", away, true);
      window.removeEventListener("keydown", esc, true);
    };
  }, [onClose]);
  const label = COL_LABEL;
  return (
    <div className="pop-menu" ref={box} role="menu" aria-label="표시할 열" style={{ left: Math.min(at.x, window.innerWidth - 200), top: at.y }}>
      {(Object.keys(label) as ColKey[]).map((c) => (
        <button key={c} role="menuitemcheckbox" aria-checked={shown(c)} onClick={() => onToggle(c)}>
          <span className="pop-check">{shown(c) ? "✓" : ""}</span>
          {label[c]}
        </button>
      ))}
      <div className="pop-sep" />
      <button
        role="menuitem"
        onClick={() => {
          onReset();
          onClose();
        }}
      >
        <span className="pop-check" />열 너비 처음대로
      </button>
    </div>
  );
}

function RenameInput({ entry, onCommit, onCancel }: { entry: Entry; onCommit: (v: string) => void; onCancel: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  // 열릴 때 한 번만 고른다. 이름 칸이 열린 채 폴더를 다시 읽으면(감시 알림) entry 가 새 객체로 오는데,
  // 그때마다 다시 고르면 치던 글자가 덮인다 (11-11 앱 시험에서 잡힘).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const dot = entry.isDir ? -1 : entry.name.lastIndexOf(".");
    el.setSelectionRange(0, dot > 0 ? dot : entry.name.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const finish = (commit: boolean) => {
    if (done.current) return;
    done.current = true;
    if (commit) onCommit(ref.current?.value ?? entry.name);
    else onCancel();
  };
  return (
    <input
      ref={ref}
      className="rename"
      defaultValue={entry.name}
      spellCheck={false}
      aria-label="새 이름"
      onMouseDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") finish(true);
        if (e.key === "Escape") finish(false);
      }}
      onBlur={() => finish(true)}
    />
  );
}
