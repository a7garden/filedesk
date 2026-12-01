// 왼쪽 — 이 PC(바탕화면 · 다운로드 · 문서 · 드라이브) · 연결(NAS · 공유 폴더) · 색 표시 · 스마트 폴더 · 설정.
// 탐색기의 「즐겨찾기 + 드라이브」 대신 일의 단위로 묶는다.
//
// 목차
//   [1] 상태 · 불러오기 — 색 개수 · 색인 상태 · 스마트 폴더 개수 · 연결 더하기
//   [2] 위젯 — 이 PC(타일) · 드라이브 · 즐겨찾기 · 앱 · 연결 · 색 표시 · 스마트 폴더 · 설정
//   [3] 사이드바 편집 — 위젯 빼기 · 끌어 차례 바꾸기 · 위젯 추가 · 타일의 이름 · 그림 · 경로 (TileEditor · TileForm)
//
//   2026.11.11 : 늘 같은 셋(바탕화면 · 다운로드 · 문서)은 세 칸 그림으로 — 고정된 자리라 글 목록으로 읽을 까닭이 없고, 그림 자리를 손이 외운다.
//                「연결」을 더했다 — NAS · 공유 폴더(\\서버\공유)를 등록해 둔다. 즐겨찾기와 같은 꼴(Place)이고 자리만 다르다.
//                「새 파일」 → 「최근 파일」, 맨 아래로. 설정(보기 › 보일 것)에서 끈다.
//   2026.11.11 : 즐겨찾기를 아래 독(FavDock)으로 옮겼다 — 숨어 있다가 마우스를 대면 올라온다.
//   2026.11.11 : 「고정」 → 「즐겨찾기」. 파일도 더한다 (누르면 연다). 제목에 끌어다 놓으면 더하고, 항목을 끌어 순서를 바꾼다.
//   2026.11.11 : 「색」 — Finder 꼬리표처럼. 쓰인 색만 개수와 함께, 누르면 모든 폴더에서 그 색 표시를 단 것을 지금 칸에 모아 보인다.
//   2026.11.11 : 드라이브를 「C: D: E: F:」 한 줄에서 한 줄에 하나로 — 볼륨 이름과 남은 용량 띠. 드라이브가 늘거나 이름이 길어도 줄이 깨지지 않는다.
//                화면 색 단추는 설정(보기)으로 옮겼다 — 하루에 한 번도 바꾸지 않는 것이 늘 보이는 자리를 차지했다.
//   2026.11.11 : 「프로젝트」(문서 저장소의 연도별 프로젝트 · 산출물 · 자료 같은 자리)를 뺐다. 일반 파일 탐색기라 폴더에 업무 뜻을 매기지 않는다 —
//                자주 가는 곳은 즐겨찾기로 둔다.
//   2026.11.11 : 「들어온 곳」(다운로드 · 바탕화면 + 새 파일 수)을 걷었다. 숫자만으로는 무엇이 들어왔는지 몰라 폴더를 열어 봐야 했고,
//                「들어온 곳」이라는 묶음도 뜻을 짐작해야 했다. 폴더 셋은 탐색기처럼 「이 PC」 맨 위로, 새 파일은 「새 파일」에 이름 그대로 보인다.
//   2026.11.12 : 「색 표시」를 색 이름 목록 → 일곱 건반 한 줄로. 자리가 Alt+1~7 과 같고, 단 것은 찬 원 + 개수 · 안 단 것은 빈 고리.
//                목록은 쓴 색만 보여 「어떤 색이 있는지 · 몇 번인지」를 몰랐고, 점이 이름 오른쪽에 붙어 줄이 어긋나 보였다.
//                건반에 파일을 끌어 놓으면 그 색을 단다.
//   2026.11.12 : 「연결」을 서버별로 묶었다 — 서버 이름 한 줄 밑에 그 공유들. 열 수 없는 공유는 흐리게 「끊김」.
//                제목의 「+」를 눌러야 나오던 주소 칸을 늘 맨 아래에 둔다 — 비었을 때의 긴 안내 글도 그 칸의 자리 글 하나로 줄었다.
//   2026.11.12 : 「연결」은 설정(보기 › 보일 것)에서 켜야 보인다 — NAS 를 쓰지 않는 사람에게는 늘 빈 구획이었다. 이미 연결을 둔 사람은 켠 채로 읽는다.
//   2026.11.12 : 「최근 파일」 → 「스마트 폴더」. 최근 파일은 처음부터 있는 스마트 폴더 하나(다운로드 · 바탕화면 · 고친:3일)가 되어
//                날 수 · 볼 곳을 고칠 수 있다. 다른 스마트 폴더는 이름과 맞는 개수 한 줄씩, 누르면 지금 칸에 모아 보인다. 맨 아래에 색인 상태 한 줄.
//   2026.11.13 : 「연결」 주소 칸이 서버 주소를 알아듣는다 — `192.168.0.2` · `\nas` · `smb://nas/공유` 를 적으면 공유 목록을 보여 고르게 하고,
//                로그인이 필요하면 Windows 로그인 창을 띄운다. 전에는 경로 확인만 해서 서버만 적으면 늘 「열 수 없다」였다.
//                칸을 누르면 「이 PC 에서 쓰던 곳」(네트워크 드라이브 · 탐색기 네트워크 위치 · 탐색기 주소 기록)을 띄워 한 번 눌러 더한다.
//   2026.11.20 : 주소 칸 · 고르는 판을 왼쪽 열에서 가운데 「연결 추가」 창으로 옮겼다 — 좁은 열 안에서 단추가 넘쳤다. 왼쪽에는 「＋ 연결 추가」 한 줄.
//   2026.11.12 : 「최근 파일」 밑에 파일 다섯 개를 이름 그대로 늘어놓던 것을 걷었다 — 스마트 폴더로 바꾼 뒤에도 파일이 왼쪽 열에 바로 올라와
//                구획이 「폴더 목록」이 아니라 「파일 목록」으로 읽혔다. 이제 모든 스마트 폴더가 이름과 개수 한 줄이고, 파일은 누르면 칸에서 본다.
//   2026.11.24 : 항목마다 오른쪽 메뉴 (사용자 요청) — 스마트 폴더 오른쪽 단추가 곧바로 편집 창을 열었고, 연결 · 즐겨찾기 · 앱은
//                마우스를 올려야 보이는 작은 × 로만 뺄 수 있었다. 열기 · 새 탭 · 경로 복사 · 편집 · 복제 · 삭제를 메뉴에 모은다.
//   2026.11.24 : 연결 이름 바꾸기 (사용자 요청) — 서버 줄(192.168.0.2 → 「사무실 NAS」)과 공유 줄을 오른쪽 메뉴 · 두 번 누르기 · F2 로 바꾼다.
//                경로는 그대로 두고 보일 이름만 바꾼다. 비우면 원래 이름으로.
//   2026.11.24 : 「즐겨찾기」를 왼쪽 열에도 둔다 (사용자 요청 · 설정 › 보기 › 표시할 항목에서 끈다). 아래 독과 같은 목록이다 —
//                독은 마우스를 대야 올라와 자주 가는 곳을 늘 보이게 두지 못했다. 제목의 「＋」는 지금 폴더를 더하고, 제목에 끌어 놓아도 더한다.
//   2026.11.26 : 사이드바 편집 (사용자 요청 「제어 센터 위젯처럼」). 어디서든 오른쪽 메뉴 › 「사이드바 편집」이면 구획이 위젯 카드가 되어
//                − 로 빼고 · 손잡이로 끌어 차례를 바꾸고 · 맨 아래 「위젯 추가」에서 다시 넣는다. 설정 › 사이드바와 같은 값을 고친다.
//                「이 PC」에 함께 있던 타일과 드라이브 목록을 두 위젯으로 나눴고, 타일은 이름 · 그림을 바꾸고 지금 폴더를 더한다.
//   2026.11.27 : 「연결」을 공유 한 줄씩으로 (사용자 지적 「자리가 확보가 안 된다」) — 서버 줄 · 들여쓰기를 걷고, 서버가 둘 이상일 때만 줄 끝에 서버 이름.
//                즐겨찾기 · 연결 줄 사이에 끌어 놓으면 그 자리에 더한다 (사용자 요청). 줄 위에 놓으면 전처럼 그 폴더로 옮긴다.
//   2026.12.01 : 타일 그림 위에 「마지막으로 연 뒤 새로 들어온 항목 수」 배지 (사용자 요청). 11.11 에 걷은 「들어온 곳」의 숫자와 달리
//                따로 묶지 않고 타일 그 자리에 붙인다 — 열면 사라져 「아직 안 본 것이 있다」만 알린다 (셈은 tileNews.ts · App 이 넘긴다).
// 항목마다 [data-drop] — 파일을 끌어다 놓으면 그 자리로 옮긴다.
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ContextMenu, { type CtxEntry, type CtxMenuState } from "./ContextMenu";
import { api, appIconUrl, defaultTiles, setSideOn, SIDE_HINT, SIDE_LABEL, SIDE_NAME, sideOn, smartPinPath, TAG_COLORS, TAG_LABEL, TILE_ICONS, type AppPin, type Drive, type HubStatus, type Place, type Places, type SideId, type SmartFolder, type TagColor, type Tile, type TileIcon, type ViewPrefs } from "./api";
import { APP_DROP, LINK_DROP, PIN_DROP, TAG_DROP } from "./App";
import { moveTo, useDragSort } from "./dragSort";
import { FolderGlyph, PlaceGlyph, SmartGlyph } from "./glyphs";
import { DocGlyph } from "./shortcut";
import { ago, kindTable, remoteOnly, scopeLabel, scopeOf, tzOffset } from "./query";
import { useUpdateState } from "./updater";
import { baseName, errText, formatBytes, norm } from "./util";

type Props = {
  places: Places | null;
  links: Place[];
  onAddLinks: (paths: string[]) => void;
  /** 「앱」에 고정한 앱 · 열기 · 빼기 · 더하기(팔레트를 앱 고정으로 연다). */
  apps: AppPin[];
  onLaunchApp: (id: string) => void;
  onUnpinApp: (id: string) => void;
  onAddApp: () => void;
  onUnlink: (path: string) => void;
  /** 연결의 보일 이름 — label 은 공유 줄 하나, host 는 서버 줄(그 서버의 연결 전부에 적는다). 빈 이름이면 원래대로. */
  onRenameLinks: (paths: string[], key: "label" | "host", name: string) => void;
  view: ViewPrefs;
  /** 사이드바 편집 — 위젯 켜고 끄기 · 차례 · 타일을 고친다 (설정 › 사이드바와 같은 값). */
  setView: (f: (v: ViewPrefs) => ViewPrefs) => void;
  /** 타일마다 마지막으로 본 뒤 새로 들어온 항목 수 (norm 경로 → 개수 · App 이 tileNews 로 센다). */
  tileNews: Map<string, number>;
  current: string;
  onGo: (path: string) => void;
  onGoNewTab: (path: string) => void;
  settingsOpen: boolean;
  onSettings: () => void;
  smart: SmartFolder[];
  /** 다운로드 · 바탕화면. */
  inbox: string[];
  onOpenSmart: (f: SmartFolder) => void;
  onEditSmart: (f: SmartFolder) => void;
  onNewSmart: () => void;
  /** 스마트 폴더를 즐겨찾기에 담는다 (독에도 선다). */
  onPinSmart: (f: SmartFolder) => void;
  /** 즐겨찾기 — 아래 독과 같은 목록. 「＋」는 지금 폴더를 더한다 · 파일은 누르면 연다. */
  pinned: Place[];
  onPinHere: () => void;
  onUnpin: (path: string) => void;
  onOpenFile: (path: string) => void;
  onMovePin: (from: number, to: number) => void;
  /** 파일 · 폴더를 끄는 중인가 — 즐겨찾기 · 연결 줄 사이에 끼울 자리를 편다. 줄 위는 「그 폴더로 옮기기」라 사이를 따로 둔다. */
  fileDrag: boolean;
  /** 스마트 폴더 복제 · 삭제 (오른쪽 메뉴). */
  onDupSmart: (f: SmartFolder) => void;
  onDeleteSmart: (id: string) => void;
  /** 알림 줄 — 경로 복사 같은 짧은 결과. */
  onNotice: (text: string, tone: "ok" | "warn") => void;
};

/** 스마트 폴더 개수를 다시 세는 간격(ms). */
const SMART_COUNT = 60000;
/** 개수를 셀 때의 상한 — 넘으면 「2000+」. */
const COUNT_LIMIT = 2000;
/** 「이 PC」에 늘 보이는 드라이브 수. 넘으면 「N개 더」로 접는다. */
const DRIVES_SHOWN = 4;
/** 남은 용량이 이 비율 아래면 띠를 경고색으로. */
const LOW_SPACE = 0.1;
/** 연결이 열리는지 다시 보는 간격(ms). 꺼진 NAS 는 묻는 데 몇 초 걸려 자주 묻지 않는다. */
const LINK_CHECK = 60000;

export default function Sidebar(props: Props) {
  const upd = useUpdateState();
  const newVersion = upd.update && (upd.phase === "available" || upd.phase === "downloading") ? upd.update.version : null;
  const { places, links, onAddLinks, onUnlink, onRenameLinks, view, setView, tileNews, current, onGo, onGoNewTab, settingsOpen, onSettings, smart, inbox, onOpenSmart, onEditSmart, onNewSmart, onPinSmart, apps, onLaunchApp, onUnpinApp, onAddApp, pinned, onPinHere, onUnpin, onOpenFile, onMovePin, fileDrag, onDupSmart, onDeleteSmart, onNotice } = props;

  // ───────── 오른쪽 메뉴 ─────────
  const [menu, setMenu] = useState<CtxMenuState | null>(null);
  /** 사이드바 편집 중인가 · 편집 중 고른 타일(경로). */
  const [editing, setEditing] = useState(false);
  const [tileSel, setTileSel] = useState<string | null>(null);
  const startEdit = (sel: string | null = null) => {
    setTileSel(sel);
    setEditing(true);
  };
  /** 모든 오른쪽 메뉴 끝에 「사이드바 편집」 — 어느 항목에서 눌러도 편집으로 들어간다. 항목 사이 빈 곳은 이것 하나. */
  const openMenu = (e: React.MouseEvent, label: string, items: CtxEntry[]) => {
    e.preventDefault();
    e.stopPropagation();
    const edit: CtxEntry = { label: "사이드바 편집", run: () => startEdit(), strong: !items.length };
    setMenu({ x: e.clientX, y: e.clientY, label, items: items.length ? [...items, "sep", edit] : [edit] });
  };
  const copyPath = (p: string) =>
    navigator.clipboard
      .writeText(p)
      .then(() => onNotice("경로 복사함", "ok"))
      .catch((err) => onNotice(errText(err), "warn"));
  /** 자리(폴더 · 드라이브 · 공유)의 공통 항목 — 열기 · 새 탭에서 열기 · 경로 복사. */
  const placeItems = (path: string): CtxEntry[] => [
    { label: "열기", run: () => onGo(path), strong: true },
    { label: "새 탭에서 열기", hint: "Ctrl+클릭", run: () => onGoNewTab(path) },
    { label: "경로 복사", run: () => copyPath(path) },
  ];

  // ───────── [1] 상태 · 불러오기 ─────────

  /** 스마트 폴더마다 맞는 개수 (넘쳤으면 truncated). */
  const [counts, setCounts] = useState<Map<string, { n: number; more: boolean }>>(new Map());
  const [hub, setHub] = useState<HubStatus | null>(null);
  /** 색마다 단 항목 수 — 「색」 구획. */
  const [tagCounts, setTagCounts] = useState<Map<TagColor, number>>(new Map());
  const [moreDrives, setMoreDrives] = useState(false);

  // 색 개수 — 목록에서 색을 바꾸면(fd:colors) 다시 센다.
  const loadColors = useCallback(() => {
    api
      .tagged(null)
      .then((items) => {
        const m = new Map<TagColor, number>();
        // 모은 항목에는 색이 없어 색마다 한 번 더 묻지 않고, memosOf 결과로 센다
        return api.memosOf(items.map((e) => e.path)).then((ms) => {
          for (const x of ms) if (x.color) m.set(x.color as TagColor, (m.get(x.color as TagColor) ?? 0) + 1);
          setTagCounts(m);
        });
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    loadColors();
    window.addEventListener("fd:colors", loadColors);
    return () => window.removeEventListener("fd:colors", loadColors);
  }, [loadColors]);

  // 색인 상태 — 30초마다. 스마트 폴더 개수를 셀지(「모든 드라이브」는 색인이 다 선 뒤에만) 여기서 정한다.
  useEffect(() => {
    if (!view.recent) return;
    const run = () => api.indexStatus().then(setHub).catch(() => {});
    run();
    const t = window.setInterval(run, 30000);
    return () => window.clearInterval(t);
  }, [view.recent]);
  const indexReady = !!hub && hub.index.volumes.length > 0 && hub.index.volumes.every((v) => v.state !== "building" && v.state !== "rebuild");

  // 스마트 폴더 개수 — 열 때 · 1분마다 뒤에서 센다 (칸의 찾기를 멈추지 않게 background). NAS 뿐인 것 · 색인이 서지 않은 「모든 드라이브」는 세지 않는다.
  const smartKey = JSON.stringify(smart) + inbox.join("|") + JSON.stringify(view.kinds);
  useEffect(() => {
    if (!view.recent || !smart.length) return;
    let alive = true;
    const run = async () => {
      for (const f of smart) {
        if (!alive) return;
        if (remoteOnly(f.scope) || (f.scope.kind === "all" && !indexReady) || (f.scope.kind === "inbox" && !inbox.length)) continue;
        try {
          const r = await api.queryFiles({ scope: scopeOf(f.scope, inbox), text: f.q, kinds: kindTable(view.kinds), tzOffsetMin: tzOffset(), limit: COUNT_LIMIT, background: true });
          if (!alive) return;
          setCounts((m) => new Map(m).set(f.id, { n: r.items.length, more: r.truncated }));
        } catch {
          /* 다음 차례에 */
        }
      }
    };
    void run();
    const t = window.setInterval(run, SMART_COUNT);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [smartKey, view.recent, indexReady]);

  // 연결 더하기 — 주소를 풀어(서버 주소 · smb:// · \서버\공유) 고르는 판을 연다. 서버면 공유 목록부터, 공유 · 폴더면 그 안부터.
  // 꺼진 NAS · 로그인 창은 몇 초 걸릴 수 있어 「확인 중」을 보인다.
  // 2026.11.18 : 사용자 요청. 공유 맨 위만 보이고 누르면 바로 더해져, 공유 안의 폴더를 연결로 둘 수 없었다.
  //   이제 두 번 누르거나 › 로 하위 폴더에 들어가고, 한 번 누르면 고르기만 하고, 「추가」 단추로 더한다.
  const [addr, setAddr] = useState("");
  const [addState, setAddState] = useState<{ busy: boolean; err: string }>({ busy: false, err: "" });
  /** 연결할 곳 고르는 판. */
  const [pick, setPick] = useState<Browse | null>(null);
  const browseSeq = useRef(0);
  /** 주소 칸을 누르면 보이는 「이 PC 에서 쓰던 곳」. 칸을 누를 때마다 다시 읽는다 (탐색기에서 방금 붙였을 수 있다). */
  const [known, setKnown] = useState<{ path: string; source: string }[] | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const linked = new Set(links.map((l) => norm(l.path)));
  const closeForm = () => {
    setAddr("");
    setPick(null);
    setFormOpen(false);
    setAddState({ busy: false, err: "" });
  };
  /** 판을 `at` 폴더로 연다 (null 이면 서버의 공유 목록). 폴더면 하위 폴더를 읽는다 — 늦게 온 답은 버린다. */
  const browseTo = (b: Omit<Browse, "dirs" | "sel" | "err">) => {
    const seq = ++browseSeq.current;
    const listed = b.at == null && b.shares ? b.shares.map((sh) => shareAt(b.server, sh)) : null;
    setPick({ ...b, dirs: listed, sel: null, err: "" });
    if (b.at == null) return;
    api
      .listDir(b.at, false)
      .then((es) => seq === browseSeq.current && setPick((x) => x && { ...x, dirs: es.filter((e) => e.isDir).map((e) => e.path) }))
      .catch((e) => seq === browseSeq.current && setPick((x) => x && { ...x, dirs: [], err: errText(e).replace(/^\[\w+\] /, "") }));
  };
  const resolveLink = (input: string) => {
    if (!input.trim()) return;
    setAddState({ busy: true, err: "" });
    setPick(null);
    api
      .netResolve(input)
      .then((t) => {
        setAddState({ busy: false, err: "" });
        if (t.shares) return browseTo({ server: t.path, shares: t.shares, at: null });
        // 공유 · 폴더 주소 — 그 안부터 보인다. 서버(\\nas)를 알면 위로 올라가 다른 공유도 고를 수 있다.
        browseTo({ server: serverOf(t.path) ?? t.path, shares: null, at: t.path });
      })
      .catch((e) => setAddState({ busy: false, err: errText(e) }));
  };
  /** 서버의 공유 목록으로 — 경로 줄 맨 앞 서버 마디. 공유 주소로 들어왔으면 그때 목록을 묻는다. */
  const goShares = () => {
    if (!pick?.at) return;
    if (pick.shares) return browseTo({ ...pick, at: null });
    setAddState({ busy: true, err: "" });
    api
      .netResolve(pick.server)
      .then((t) => {
        setAddState({ busy: false, err: "" });
        if (t.shares) browseTo({ server: t.path, shares: t.shares, at: null });
      })
      .catch((e) => setAddState({ busy: false, err: errText(e) }));
  };
  /** 고른 곳(없으면 지금 들어와 있는 폴더)을 연결에 더한다. 판은 남긴다 — 여러 곳을 잇달아 더하게. */
  const addPicked = () => {
    const target = pick?.sel ?? pick?.at;
    if (!target || linked.has(norm(target))) return;
    onAddLinks([target]);
  };
  const openForm = () => {
    if (formOpen) return;
    browseSeq.current++; // 닫은 뒤 늦게 온 답이 새 창에 지난 판을 띄우지 않게
    setPick(null);
    setFormOpen(true);
    api
      .netKnown()
      .then(setKnown)
      .catch(() => setKnown([]));
  };
  const suggestions = (known ?? []).filter((k) => !linked.has(norm(k.path)));

  /** 이름을 고치는 중인 연결 줄 — label 은 공유 이름(id 는 경로), host 는 서버 이름(id 는 서버 · at 은 칸을 띄울 공유 줄의 경로). */
  const [renaming, setRenaming] = useState<{ key: "host" | "label"; id: string; at?: string } | null>(null);

  // 연결이 열리는가 — 열 때 · 연결이 바뀔 때 · 1분마다. 모르는 동안(null)은 열린 것처럼 그린다
  const [offline, setOffline] = useState<Set<string> | null>(null);
  const linkKey = links.map((l) => l.path).join("|");
  useEffect(() => {
    if (!links.length) return setOffline(null);
    const run = () =>
      api
        .dirsOf(links.map((l) => l.path))
        .then((ok) => setOffline(new Set(links.filter((_, i) => !ok[i]).map((l) => norm(l.path)))))
        .catch(() => {});
    run();
    const t = window.setInterval(run, LINK_CHECK);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkKey]);

  // ───────── [2] 그리기 ─────────

  const drives = places?.drives ?? [];
  const shownDrives = moreDrives ? drives : drives.slice(0, DRIVES_SHOWN);
  /** 서버 이름 → 그 공유들. 등록한 순서를 지킨다. */
  const hosts = new Map<string, Place[]>();
  for (const l of links) hosts.set(hostOf(l.path), [...(hosts.get(hostOf(l.path)) ?? []), l]);
  /** 연결 한 줄씩 — 같은 서버끼리 붙여서. */
  const linkRows = [...hosts].flatMap(([host, ls]) => ls.map((l) => ({ host, ls, l })));
  const manyHosts = hosts.size > 1;
  const here = norm(current);
  /** 자리로 가는 단추의 공통 — 놓을 자리 · 지금 자리 표시 · Ctrl / 가운데 단추는 새 탭. */
  const nav = (path: string) => ({
    "data-drop": path,
    "aria-current": norm(path) === here ? ("page" as const) : undefined,
    onClick: (e: React.MouseEvent) => (e.ctrlKey ? onGoNewTab(path) : onGo(path)),
    onMouseDown: (e: React.MouseEvent) => {
      if (e.button === 1) {
        e.preventDefault();
        onGoNewTab(path);
      }
    },
  });

  // 구획마다 한 덩어리 — 설정 › 보기 › 사이드바 의 차례대로 늘어놓는다 (view.sideOrder · 끈 것은 view.sideOff · 즐겨찾기 · 연결 · 스마트 폴더는 제 설정).
  // 2026.11.24 : 사용자 요청 「사이드바에 둘 구획을 고를 수 있게」.
  /** 즐겨찾기 한 줄의 메뉴 — 폴더면 자리 항목, 파일이면 열기 · 경로 복사. 차례 옮기기 · 제거. */
  const favItems = (f: Place, i: number): CtxEntry[] => [
    ...(f.smart ? smartPinItems(f) : f.file ? [{ label: "열기", run: () => onOpenFile(f.path), strong: true }, { label: "경로 복사", run: () => copyPath(f.path) }] : placeItems(f.path)),
    "sep",
    { label: "위로 옮기기", disabled: i === 0, run: () => onMovePin(i, i - 1) },
    { label: "아래로 옮기기", disabled: i === pinned.length - 1, run: () => onMovePin(i, i + 2) },
    "sep",
    { label: "즐겨찾기에서 제거", run: () => onUnpin(f.path) },
  ];
  /** 즐겨찾기에 담은 스마트 폴더 — 목록에서 그 폴더를 찾는다. 지운 스마트 폴더면 없다 (App 이 지울 때 즐겨찾기도 걷는다). */
  const smartOf = (f: Place) => (f.smart ? smart.find((x) => x.id === f.smart) : undefined);
  // 지운 것이면 까닭만 흐리게 적는다 — 비워 두면 메뉴가 구분선으로 시작한다
  const smartPinItems = (f: Place): CtxEntry[] => {
    const s = smartOf(f);
    return s ? [{ label: "열기", run: () => onOpenSmart(s), strong: true }, { label: "이름 · 조건 편집…", run: () => onEditSmart(s) }] : [{ label: "지운 스마트 폴더", disabled: true }];
  };
  /** 보이는 위젯 — 차례대로. */
  const visible = view.sideOrder.filter((id) => sideOn(view, id));
  /** 타일 — 고친 적 없으면 이 PC 의 바탕화면 · 다운로드 · 문서. */
  const tiles: Tile[] = view.tiles ?? (places ? defaultTiles(places.known) : []);
  // 타일을 다 뺐으면 「이 PC」는 그리지 않는다 — 드라이브는 제 머리를 단다
  const drivesTail = tiles.length > 0 && visible[visible.indexOf("drives") - 1] === "pc";
  /** 타일을 고친다. 처음 고칠 때 지금 보이는 타일을 그대로 적어 둔다 (그 뒤로는 고른 경로를 따른다). */
  const setTiles = (f: (ts: Tile[]) => Tile[]) => setView((v) => ({ ...v, tiles: f(v.tiles ?? (places ? defaultTiles(places.known) : [])) }));
  const sections: Record<SideId, React.ReactNode> = {
    pc: tiles.length > 0 && (
      <section>
        <h2>이 PC</h2>
        {/* 타일 — 처음에는 바탕화면 · 다운로드 · 문서. 자리가 고정이라 손이 외운다. 편집에서 이름 · 그림을 바꾸고 더한다 */}
        <div className="known-grid">
          {tiles.map((t) => {
            const fresh = tileNews.get(norm(t.path)) ?? 0;
            return (
              <button
                key={t.path}
                className={"known-tile" + (norm(t.path) === here ? " current" : "")}
                title={fresh ? `${t.path}\n마지막으로 연 뒤 새 항목 ${fresh}개` : t.path}
                {...nav(t.path)}
                onContextMenu={(e) =>
                  openMenu(e, t.name, [
                    ...placeItems(t.path),
                    "sep",
                    { label: "이름 · 그림 편집…", run: () => startEdit(t.path) },
                    { label: "타일에서 제거", run: () => setTiles((ts) => ts.filter((x) => x.path !== t.path)) },
                  ])
                }
              >
                {/* 그림 자리는 <i> — <span> 이면 이름 자르기(.known-tile span)에 같이 걸리고, 이름을 찾는 시험(e2e side-edit)이 두 칸씩 읽는다 */}
                <i className="tile-glyph">
                  <PlaceGlyph kind={t.icon} />
                  {fresh > 0 && (
                    <b className="tile-badge" aria-label={`새 항목 ${fresh}개`}>
                      {fresh > 99 ? "99+" : fresh}
                    </b>
                  )}
                </i>
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>
      </section>
    ),
    drives: drives.length > 0 && (
      // 「이 PC」 바로 뒤에 서면 머리 없이 붙는다 — 두 위젯으로 갈라지기 전(2026.11.26) 모양 그대로
      <section className={drivesTail ? "side-tail" : undefined}>
        {!drivesTail && <h2>드라이브</h2>}
        <ul className="drive-list">
          {shownDrives.map((d) => (
            <li key={d.path} onContextMenu={(e) => openMenu(e, d.label, placeItems(d.path))}>
              {driveRow(d, current, onGo, onGoNewTab)}
            </li>
          ))}
          {drives.length > DRIVES_SHOWN && (
            <li>
              <button className="side-empty" aria-expanded={moreDrives} onClick={() => setMoreDrives((v) => !v)}>
                {moreDrives ? "접기" : `드라이브 ${drives.length - DRIVES_SHOWN}개 더`}
              </button>
            </li>
          )}
        </ul>
      </section>
    ),
    favs: (
      <>
          {view.sideFavs && (
            <section>
              <h2 className="side-head" data-drop={PIN_DROP}>
                즐겨찾기
                <button className="side-add" aria-label="지금 폴더를 즐겨찾기에 추가" title="지금 폴더를 즐겨찾기에 추가 (Ctrl+D)" onClick={onPinHere}>
                  ＋
                </button>
              </h2>
              <ul>
                {pinned.map((f, i) => {
                  const ext = f.file ? (/\.([^.\\]+)$/.exec(f.path)?.[1] ?? "").toLowerCase() : "";
                  const sf = smartOf(f);
                  return (
                    <li key={f.path} className="side-row">
                      {/* 끼울 자리 — 끄는 동안만, 줄 경계에 얇게 겹쳐 (탐색기 「빠른 실행」처럼). 줄을 밀어내지 않아 놓으려던 줄이 움직이지 않는다 */}
                      {fileDrag && <span className="side-gap" data-drop={`${PIN_DROP}@${i}`} aria-hidden="true" />}
                      {fileDrag && i === pinned.length - 1 && <span className="side-gap end" data-drop={PIN_DROP} aria-hidden="true" />}
                      {f.smart ? (
                        <button
                          className="nav-item fav-item smart-item"
                          title={sf ? `스마트 폴더 · ${sf.q}\n${scopeLabel(sf.scope)}` : "지운 스마트 폴더"}
                          onClick={() => sf && onOpenSmart(sf)}
                          onContextMenu={(e) => openMenu(e, sf?.name ?? f.name, favItems(f, i))}
                        >
                          <SmartGlyph />
                          <span>{sf?.name ?? f.name}</span>
                        </button>
                      ) : f.file ? (
                        <button className="nav-item fav-item" title={`${f.path}\n열기`} onClick={() => onOpenFile(f.path)} onContextMenu={(e) => openMenu(e, f.name, favItems(f, i))}>
                          <DocGlyph ext={ext} path={f.path} />
                          <span>{f.name}</span>
                        </button>
                      ) : (
                        <button
                          className={"nav-item fav-item" + (norm(f.path) === here ? " current" : "")}
                          title={`${f.path}\n가운데 단추 · Ctrl: 새 탭`}
                          {...nav(f.path)}
                          onContextMenu={(e) => openMenu(e, f.name, favItems(f, i))}
                        >
                          <FolderGlyph />
                          <span>{f.name}</span>
                        </button>
                      )}
                      <button className="side-x" title="즐겨찾기에서 제거" aria-label={`${sf?.name ?? f.name} 즐겨찾기에서 제거`} onClick={() => onUnpin(f.path)}>
                        ×
                      </button>
                    </li>
                  );
                })}
                {pinned.length === 0 && (
                  <li>
                    <button className="side-empty" data-drop={PIN_DROP} onClick={onPinHere} title="폴더 · 파일을 여기에 끌어 놓아도 추가">
                      지금 폴더 추가
                    </button>
                  </li>
                )}
              </ul>
            </section>
          )}
      </>
    ),
    apps: (
      <>
          {/* 앱 — 자주 여는 프로그램. 2026.11.18 : 사용자 요청. 파일을 찾다가 그 파일을 다룰 앱을 여는 일이 잦다 */}
          <section>
            <h2 className="side-head" data-drop={APP_DROP}>
              앱
              {/* 빈 목록이면 아래 「＋ 앱 추가」 한 줄이 같은 일을 한다 — 머리에도 ＋ 를 두면 같은 단추가 두 개 (2026.11.24 사용자 지적) */}
              {apps.length > 0 && (
                <button className="side-add" aria-label="앱 추가" title="앱 추가 · 실행 파일 · 바로가기를 끌어 놓아도 추가" onClick={onAddApp}>
                  ＋
                </button>
              )}
            </h2>
            <ul>
              {apps.map((a) => (
                <li key={a.id} className="side-row">
                  <button
                    className="nav-item app-item"
                    title={`${a.name} 열기`}
                    onClick={() => onLaunchApp(a.id)}
                    onContextMenu={(e) =>
                      openMenu(e, a.name, [
                        { label: "열기", run: () => onLaunchApp(a.id), strong: true },
                        "sep",
                        { label: "「앱」에서 빼기", run: () => onUnpinApp(a.id) },
                      ])
                    }
                  >
                    <img src={appIconUrl(a.icon, 16)} width={16} height={16} alt="" draggable={false} />
                    <span>{a.name}</span>
                  </button>
                  <button className="side-x" title="앱 목록에서 제거" aria-label={`${a.name} 앱 목록에서 제거`} onClick={() => onUnpinApp(a.id)}>
                    ×
                  </button>
                </li>
              ))}
              {/* 2026.11.24 : 「앱 고정」 → 「＋ 앱 추가」 (사용자 지적). 명령인지 제목인지 읽히지 않았다 — 「연결 추가」와 같은 꼴로 맞추고 끌어 놓을 자리도 겸한다 */}
              {apps.length === 0 && (
                <li>
                  <button className="side-empty side-add-row" data-drop={APP_DROP} onClick={onAddApp} title="자주 여는 프로그램을 골라 둔다 · 실행 파일 · 바로가기를 끌어 놓아도 추가">
                    ＋ 앱 추가
                  </button>
                </li>
              )}
            </ul>
          </section>
      </>
    ),
    links: (
      <>
          {view.links && (
            <section>
              <h2 className="side-head" data-drop={LINK_DROP}>
                연결
              </h2>
              {/* 2026.11.27 : 서버 줄 밑에 공유를 들여 쓰던 것을 공유 한 줄씩으로 (사용자 지적 「자리가 확보가 안 된다」) — 서버 하나에 공유 하나여도 두 줄을 썼다.
                  서버가 둘 이상일 때만 줄 끝에 흐리게 서버 이름을 단다. 하나뿐이면 모두 같은 서버라 적을 까닭이 없다.
                  서버 이름 바꾸기 · 주소 복사 · 모두 제거는 공유 줄의 오른쪽 메뉴로 옮겼다. 서버끼리는 등록한 차례로 붙여 둔다 (hosts). */}
              <ul>
                {linkRows.map(({ host, ls, l }, i) => {
                  const off = !!offline?.has(norm(l.path));
                  const plain = shareOf(l.path) ?? l.name;
                  const shown = l.label ?? plain;
                  const alias = ls.find((x) => x.host)?.host;
                  const server = alias ?? host;
                  const paths = ls.map((x) => x.path);
                  // 끼울 자리의 차례는 links 의 차례다 — 줄은 서버끼리 붙여 그려 화면 차례(i)와 다를 수 있다
                  const at = links.indexOf(l);
                  const gaps = fileDrag && (
                    <>
                      <span className="side-gap" data-drop={`${LINK_DROP}@${at}`} aria-hidden="true" />
                      {i === linkRows.length - 1 && <span className="side-gap end" data-drop={`${LINK_DROP}@${at + 1}`} aria-hidden="true" />}
                    </>
                  );
                  if (renaming && (renaming.key === "label" ? renaming.id === l.path : renaming.id === host && renaming.at === l.path)) {
                    const byHost = renaming.key === "host";
                    return (
                      <li key={l.path} className="side-row link-rename">
                        <NameInput
                          value={byHost ? server : shown}
                          onDone={(v) => {
                            setRenaming(null);
                            if (v == null) return;
                            if (byHost) onRenameLinks(paths, "host", v.trim() === host ? "" : v);
                            else onRenameLinks([l.path], "label", v.trim() === plain ? "" : v);
                          }}
                        />
                      </li>
                    );
                  }
                  const renameShare = () => setRenaming({ key: "label", id: l.path });
                  return (
                    <li key={l.path} className="side-row">
                      {gaps}
                      <button
                        className={"nav-item link-share" + (norm(l.path) === here ? " current" : "") + (off ? " off" : "")}
                        onContextMenu={(e) =>
                          openMenu(e, shown, [
                            ...placeItems(l.path),
                            "sep",
                            { label: "이름 바꾸기…", hint: "F2", run: renameShare },
                            ...(l.label ? [{ label: `원래 이름으로 (${plain})`, run: () => onRenameLinks([l.path], "label", "") }] : []),
                            "sep",
                            { label: `서버 이름 바꾸기… (${server})`, run: () => setRenaming({ key: "host", id: host, at: l.path }) },
                            ...(alias ? [{ label: `서버 원래 이름으로 (${host})`, run: () => onRenameLinks(paths, "host", "") }] : []),
                            { label: "서버 주소 복사", run: () => copyPath(serverOf(l.path) ?? host) },
                            "sep",
                            { label: "연결에서 제거", run: () => onUnlink(l.path) },
                            ...(ls.length > 1
                              ? [{ label: `이 서버의 연결 모두 제거 (${ls.length}개)`, run: () => window.confirm(`「${server}」 의 연결 ${ls.length}개를 모두 제거할까요? 파일은 지워지지 않습니다.`) && paths.forEach(onUnlink) }]
                              : []),
                          ])
                        }
                        onKeyDown={(e) => {
                          if (e.key !== "F2") return;
                          e.preventDefault();
                          e.stopPropagation();
                          renameShare();
                        }}
                        title={`${l.path}${alias ? `\n서버: ${alias}` : ""}${off ? "\n연결할 수 없음" : ""}\n가운데 단추 · Ctrl: 새 탭 · F2: 이름 바꾸기`}
                        {...nav(l.path)}
                      >
                        <PlaceGlyph kind="net" size={14} />
                        <span>{shown}</span>
                        {(off || manyHosts) && (
                          <span className="link-tail">
                            {off && <em>끊김</em>}
                            {manyHosts && server}
                          </span>
                        )}
                      </button>
                      <button className="side-x" title="연결에서 제거" aria-label={`${l.name} 연결에서 제거`} onClick={() => onUnlink(l.path)}>
                        ×
                      </button>
                    </li>
                  );
                })}
              </ul>
              {/* 늘 맨 아래 「연결 추가」 — 누르면 연결 창이 뜬다. 폴더를 끌어 놓아도 더한다.
                  2026.11.20 : 사용자 요청. 주소 칸 · 고르는 판 · 추가 단추가 좁은 왼쪽 열 안에 펼쳐져 단추가 넘쳤다 — 가운데 창으로 옮겼다. */}
              <button className="side-empty link-add" data-drop={LINK_DROP} onClick={openForm}>
                ＋ 연결 추가
              </button>
            </section>
          )}
      </>
    ),
    tags: (
      <>
          <section>
          {/* 2026.11.24 : 「색 표시」 머리글을 뗐다 (사용자 지적) — 일곱 색 건반만으로 무엇인지 읽힌다 */}
            {/* 일곱 건반 — 자리가 Alt+1~7 과 같다. 단 것은 찬 원 밑에 개수, 안 단 것은 빈 고리 */}
            <div className="tag-keys" role="toolbar" aria-label="색 표시 모아 보기">
              {TAG_COLORS.map((c, i) => {
                const n = tagCounts.get(c) ?? 0;
                return (
                  <button
                    key={c}
                    className={`tag-key tag-${c}` + (n ? " used" : "")}
                    data-drop={TAG_DROP + c}
                    aria-label={`${TAG_LABEL[c]} ${n}개`}
                    title={n ? `${TAG_LABEL[c]} ${n}개 (Alt+${i + 1})` : `${TAG_LABEL[c]} 없음 (Alt+${i + 1})`}
                    onClick={() => n && window.dispatchEvent(new CustomEvent("fd:tagged", { detail: c }))}
                  >
                    <span className="tag-key-dot" />
                    <span className="tag-key-n">{n || ""}</span>
                  </button>
                );
              })}
            </div>
          </section>
      </>
    ),
    smart: (
      <>
          {view.recent && (
            <section className="smart-section">
              <h2 className="side-head">
                스마트 폴더
                <button className="side-add" aria-label="새 스마트 폴더" title="새 스마트 폴더" onClick={onNewSmart}>
                  ＋
                </button>
              </h2>
              <ul>
                {smart.map((f) => {
                  const c = counts.get(f.id);
                  return (
                    <li key={f.id}>
                      <button
                        className="nav-item smart-item"
                        title={`${f.q}\n${scopeLabel(f.scope)}`}
                        onClick={() => onOpenSmart(f)}
                        onContextMenu={(e) =>
                          openMenu(e, f.name, [
                            { label: "열기", run: () => onOpenSmart(f), strong: true },
                            { label: "이름 · 조건 편집…", run: () => onEditSmart(f) },
                            { label: "복제", run: () => onDupSmart(f) },
                            "sep",
                            pinned.some((x) => x.smart === f.id)
                              ? { label: "즐겨찾기에서 제거", run: () => onUnpin(smartPinPath(f.id)) }
                              : { label: "즐겨찾기에 추가", run: () => onPinSmart(f) },
                            "sep",
                            { label: "삭제", run: () => window.confirm(`스마트 폴더 「${f.name}」 을(를) 삭제할까요? 파일은 지워지지 않습니다.`) && onDeleteSmart(f.id) },
                          ])
                        }
                      >
                        <SmartGlyph />
                        <span>{f.name}</span>
                        {c && <span className="count">{c.more ? `${c.n.toLocaleString("ko-KR")}+` : c.n.toLocaleString("ko-KR")}</span>}
                      </button>
                    </li>
                  );
                })}
                {smart.length === 0 && (
                  <li>
                    <button className="side-empty" onClick={onNewSmart}>
                      새 스마트 폴더
                    </button>
                  </li>
                )}
              </ul>
              {hub && <p className="side-hint index-line" title={indexTitle(hub)}>{indexLine(hub)}</p>}
            </section>
          )}
      </>
    ),
  };
  // ───────── [3] 사이드바 편집 ─────────

  // 끌어 차례 바꾸기 — 보이는 위젯끼리. 숨은 위젯은 제자리에 둔 채 보이는 위젯 자리만 다시 채운다 (설정 › 사이드바의 차례와 하나다)
  const sort = useDragSort<HTMLOListElement>(visible.length, (from, to) =>
    setView((v) => {
      const moved = moveTo(
        v.sideOrder.filter((id) => sideOn(v, id)),
        from,
        to,
      );
      let k = 0;
      return { ...v, sideOrder: v.sideOrder.map((id) => (sideOn(v, id) ? moved[k++] : id)) };
    }),
  );
  /** 위젯 추가 — 켜고 맨 아래로. */
  const addWidget = (id: SideId) => setView((v) => ({ ...setSideOn(v, id, true), sideOrder: [...v.sideOrder.filter((x) => x !== id), id] }));
  const doneEdit = () => {
    setEditing(false);
    setTileSel(null);
  };
  // Esc — 고른 타일이 있으면 그것부터 닫고, 없으면 편집을 마친다. 글 칸 · 메뉴 · 창 안의 Esc 는 그쪽이 먼저 받는다
  useEffect(() => {
    if (!editing) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || (e.target as HTMLElement).closest?.("input, .ctx-menu, [role=dialog]")) return;
      e.preventDefault();
      e.stopPropagation();
      if (tileSel) setTileSel(null);
      else doneEdit();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [editing, tileSel]);
  const hidden = view.sideOrder.filter((id) => !sideOn(view, id));
  const picked = tiles.find((t) => t.path === tileSel) ?? null;
  /** 지금 폴더를 타일로 더할 수 있나 — 드라이브 · 공유 경로이고 아직 타일이 아닌 것 (찾기 결과 · 색 표시 모아 보기는 경로가 아니다). */
  const canAddHere = /^([A-Za-z]:\\|\\\\)/.test(current) && !tiles.some((t) => norm(t.path) === here);
  const removeTile = (p: string) => {
    setTiles((ts) => ts.filter((x) => x.path !== p));
    if (tileSel === p) setTileSel(null);
  };
  const addHere = () => {
    if (!canAddHere) return;
    setTiles((ts) => [...ts, { path: current, name: baseName(current) || current, icon: "folder" }]);
    setTileSel(current);
  };

  if (editing)
    return (
      <nav className="side editing" aria-label="사이드바 편집" onContextMenu={(e) => e.preventDefault()}>
        <div className="side-drag" data-tauri-drag-region aria-hidden="true" />
        <div className="edit-bar">
          <span>사이드바 편집</span>
          <button className="act primary" onClick={doneEdit} title="편집 마치기 (Esc)">
            완료
          </button>
        </div>
        <ol className={"widget-list" + (sort.dragging ? " sorting" : "")} ref={sort.list} aria-label="사이드바 위젯">
          {visible.map((id, i) => (
            <li key={id} className="widget" {...sort.item(i)}>
              {/* 머리 줄 전체가 손잡이 — 점 여섯 개 손잡이를 따로 두지 않는다 (2026.11.26 사용자 지적 「애플스럽지 않음」).
                  빼기는 제어 센터처럼 카드 왼쪽 위 모서리에 걸친다 */}
              <button className="widget-handle" {...sort.handle(i, SIDE_LABEL[id])}>
                {SIDE_NAME[id]}
              </button>
              <button className="widget-x" title="사이드바에서 빼기" aria-label={`${SIDE_NAME[id]} 위젯 빼기`} onClick={() => setView((v) => setSideOn(v, id, false))}>
                <MinusGlyph />
              </button>
              {id === "pc" ? (
                <div className="widget-body">
                  <TileEditor
                    tiles={tiles}
                    sel={tileSel}
                    onSel={setTileSel}
                    canAdd={canAddHere}
                    here={current}
                    onAdd={addHere}
                    onMove={(from, to) => setTiles((ts) => moveTo(ts, from, to))}
                    onRemove={removeTile}
                  />
                  {picked && (
                    <TileForm
                      key={picked.path}
                      tile={picked}
                      col={tiles.indexOf(picked) % TILE_COLS}
                      onChange={(t) => setTiles((ts) => ts.map((x) => (x.path === picked.path ? t : x)))}
                      onRemove={() => removeTile(picked.path)}
                      onClose={() => setTileSel(null)}
                    />
                  )}
                  {view.tiles && (
                    <button
                      className="side-empty"
                      title="바탕화면 · 다운로드 · 문서 셋으로"
                      onClick={() => {
                        setView((v) => ({ ...v, tiles: null }));
                        setTileSel(null);
                      }}
                    >
                      타일 처음대로
                    </button>
                  )}
                </div>
              ) : (
                // 미리 보기 — 누르기 · 끌어 놓기는 편집을 마친 뒤에
                <div className="widget-body" inert>
                  {sections[id] || <p className="side-hint">비어 있음</p>}
                </div>
              )}
            </li>
          ))}
        </ol>
        <section className="widget-gallery" aria-label="위젯 추가">
          <h2>위젯 추가</h2>
          {hidden.length ? (
            <ul>
              {hidden.map((id) => (
                <li key={id}>
                  <button className="widget-add" onClick={() => addWidget(id)} title={`${SIDE_NAME[id]} 위젯을 사이드바 맨 아래에 추가`}>
                    <span className="widget-plus" aria-hidden="true">
                      ＋
                    </span>
                    <span className="widget-add-text">
                      <b>{SIDE_NAME[id]}</b>
                      <small>{SIDE_HINT[id]}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="side-hint">모든 위젯이 사이드바에 있음</p>
          )}
        </section>
      </nav>
    );

  return (
    <nav
      className="side"
      aria-label="위치"
      onContextMenu={(e) => {
        // 연결 추가 창은 포털이라 React 이벤트가 여기까지 올라온다 — 그 창 · 열린 메뉴 안의 오른쪽 단추는 건드리지 않는다
        // (주소 칸의 붙여넣기 메뉴가 막히고, 메뉴 위에서 누르면 메뉴가 「사이드바 편집」 하나로 바뀌었다)
        const t = e.target as Node;
        if (!e.currentTarget.contains(t) || (t as HTMLElement).closest?.(".ctx-menu")) return;
        openMenu(e, "사이드바", []);
      }}
    >
      {menu && <ContextMenu menu={menu} onClose={() => setMenu(null)} />}
      {/* 창 끌기는 제목 줄 옆 띠에서만. 2026.11.18 : 사용자 지적 — 왼쪽 열 전체가 끌기 자리여서 항목 사이 빈 곳 · 목록 아래를 누르고 끌어도 창이 움직였다 */}
      <div className="side-drag" data-tauri-drag-region aria-hidden="true" />
      {visible.map((id) => (
        <Fragment key={id}>{sections[id]}</Fragment>
      ))}
      {formOpen &&
        createPortal(
          <div className="set-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeForm()}>
            <div
              className="link-dialog"
              role="dialog"
              aria-modal="true"
              aria-label="연결 추가"
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Escape") closeForm();
              }}
            >
              <header className="link-dialog-head">
                <h2>연결 추가</h2>
                <button type="button" className="link-dialog-x" aria-label="닫기" title="닫기 (Esc)" onClick={closeForm}>
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M.5.5l9 9M9.5.5l-9 9" stroke="currentColor" />
                  </svg>
                </button>
              </header>
              {/* 서버 주소를 적고 Enter 면 공유를 고른다. 처음에는 이 PC 에서 쓰던 곳이 뜬다 */}
              <form
                className="link-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  resolveLink(addr);
                }}
              >
                <div className="link-addr">
                  <input
                    autoFocus
                    value={addr}
                    placeholder="NAS · 서버 주소 (예: 192.168.0.2 · \\nas\공유)"
                    aria-label="서버 주소"
                    spellCheck={false}
                    disabled={addState.busy}
                    onChange={(e) => {
                      setAddr(e.target.value);
                      setPick(null);
                      if (addState.err) setAddState({ busy: false, err: "" });
                    }}
                  />
                  <button type="submit" className="act" disabled={addState.busy || !addr.trim()}>
                    열기
                  </button>
                </div>
                {(addState.busy || addState.err) && (
                  <p className={"side-hint" + (addState.err ? " warn" : "")} role="status">
                    {addState.busy ? "확인 중…" : addState.err}
                  </p>
                )}
                {pick && (
                  <div className="link-pick" role="group" aria-label="연결할 곳 고르기">
                    {/* 경로 줄 — 마디마다 눌러 그 자리로. 2026.11.20 : 「‹ 위로 + 끝 두 마디」 → 마디 줄. 창이 넓어 경로 전체가 들어가고,
                        몇 단계 위로 갈 때 ‹ 를 여러 번 누르지 않는다. 맨 앞 서버 마디는 공유 목록, 마지막 마디는 지금 자리(누르지 않는다) */}
                    <nav className="link-crumbs" aria-label="지금 위치">
                      {crumbsOf(pick).map((c, i, all) =>
                        i === all.length - 1 ? (
                          <span key={c.label + i} aria-current="location" title={c.path ?? pick.server}>
                            {c.label}
                          </span>
                        ) : (
                          <span key={c.label + i} className="link-crumb-step">
                            <button
                              type="button"
                              title={c.path ?? `${pick.server} 의 공유 폴더`}
                              disabled={c.path == null && !serverOf(pick.server)}
                              onClick={() => (c.path == null ? goShares() : browseTo({ ...pick, at: c.path }))}
                            >
                              {c.label}
                            </button>
                            <span aria-hidden="true">›</span>
                          </span>
                        ),
                      )}
                    </nav>
                    <div className="link-pick-list" role="listbox" aria-label="폴더">
                      {pick.dirs == null && <p className="link-pick-head">읽는 중…</p>}
                      {pick.dirs?.length === 0 && <p className={"link-pick-head" + (pick.err ? " warn" : "")}>{pick.err || "하위 폴더 없음"}</p>}
                      {pick.dirs?.map((d) => {
                        const have = linked.has(norm(d));
                        return (
                          <div
                            key={d}
                            role="option"
                            tabIndex={0}
                            aria-selected={pick.sel === d}
                            className={"link-pick-row" + (pick.sel === d ? " sel" : "")}
                            onClick={() => setPick({ ...pick, sel: pick.sel === d ? null : d })}
                            onDoubleClick={() => browseTo({ ...pick, at: d })}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") browseTo({ ...pick, at: d });
                              else if (e.key === " ") setPick({ ...pick, sel: d });
                              else return;
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                          >
                            <PlaceGlyph kind="net" size={14} />
                            <span>{baseName(d)}</span>
                            {have && <em>추가됨</em>}
                            <button
                              type="button"
                              className="link-in"
                              tabIndex={-1}
                              title="안으로 들어가기 (두 번 누르기 · Enter)"
                              aria-label={`${baseName(d)} 안으로`}
                              onClick={(e) => {
                                e.stopPropagation();
                                browseTo({ ...pick, at: d });
                              }}
                            >
                              ›
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    {(() => {
                      const target = pick.sel ?? pick.at;
                      const have = !!target && linked.has(norm(target));
                      return (
                        <div className="link-pick-foot">
                          <button type="button" className="act primary" disabled={!target || have} onClick={addPicked} title={target ?? undefined}>
                            {!target ? "폴더 선택" : have ? "추가됨" : `「${baseName(target)}」 추가`}
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                )}
                {formOpen && !pick && !addr && !addState.busy && !addState.err && (
                  <div className="link-pick" role="group" aria-label="이 PC 에서 쓰던 네트워크 위치">
                    {suggestions.length > 0 && <p className="link-pick-head">이 PC에서 쓰던 위치</p>}
                    {suggestions.map((k) => (
                      <button key={k.path} type="button" className="link-pick-row" title={k.path} onClick={() => resolveLink(k.path)}>
                        <PlaceGlyph kind="net" size={14} />
                        <span>{k.path.replace(/^[\\/]+/, "")}</span>
                        <em>{k.source}</em>
                      </button>
                    ))}
                    {known && !suggestions.length && <p className="link-pick-head">예: 192.168.0.2 · \\nas\공유</p>}
                  </div>
                )}
              </form>
            </div>
          </div>,
          document.body,
        )}

      <div className="side-foot">
        <button
          className={"settings-btn" + (newVersion ? " has-new" : "")}
          aria-expanded={settingsOpen}
          title={newVersion ? `설정 (Ctrl+,) · 새 버전 ${newVersion}` : "설정 (Ctrl+,)"}
          onClick={onSettings}
        >
          설정
        </button>
      </div>
    </nav>
  );
}

/** 왼쪽 열 안에서 이름을 고치는 칸 — Enter · 칸 밖을 누르면 정하고(onDone(값)), Esc 면 그만둔다(onDone(null)).
 *  목록의 이름 바꾸기(Pane 의 rename)와 같은 꼴이다. 키는 목록 · 앱 단축키로 새지 않게 여기서 멈춘다. */
function NameInput({ value, onDone }: { value: string; onDone: (v: string | null) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  const finish = (v: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(v);
  };
  return (
    <input
      ref={ref}
      className="rename"
      defaultValue={value}
      spellCheck={false}
      aria-label="보일 이름 (비우면 원래 이름)"
      onMouseDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") finish(ref.current?.value ?? value);
        if (e.key === "Escape") finish(null);
      }}
      onBlur={() => finish(ref.current?.value ?? value)}
    />
  );
}

/** 타일 그림 이름 — 고르는 판의 읽기 글 · 풍선 도움말. */
const ICON_LABEL: Record<TileIcon, string> = {
  folder: "폴더", desktop: "바탕화면", download: "다운로드", docs: "문서", home: "집", star: "별", heart: "하트", work: "가방",
  book: "책", calendar: "달력", image: "그림", music: "음악", video: "영상", code: "코드", archive: "보관 상자", cloud: "클라우드", net: "서버", user: "사람",
};

/** 타일 격자의 열 수 — styles.css .known-grid 와 같다. 편집 판 꼬리가 고른 타일의 열을 가리킨다. */
const TILE_COLS = 3;
/** 이만큼 움직여야 끌기다 — 그 아래는 누르기(고르기). */
const DRAG_START = 4;

/** 빼기 표시 — 빨간 원 안의 가로줄 (위젯 · 타일). */
function MinusGlyph() {
  return (
    <svg width="8" height="8" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M1.5 5h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

type TileDrag = { from: number; to: number; dx: number; dy: number; x0: number; y0: number; slots: DOMRect[]; moved: boolean };

/** 편집 중의 타일 — 누르면 그 타일을 고르고(아래 TileForm), 잡고 끌면 자리를 옮기고, 끝의 ＋ 는 지금 폴더를 더한다.
 *  2026.11.26 : ‹ › 단추로 한 칸씩 옮기던 것을 끌기로 바꿨다 (사용자 지적 「애플스럽지 않음」). 끄는 타일은 손을 따라오고
 *  나머지는 놓일 차례의 자리로 비켜선다 — 홈 화면 아이콘처럼. 키보드는 Ctrl+← → 로 옮긴다.
 *  빼기(−)는 올려 둘 때 · 고른 타일에만 — 늘 보이면 위젯의 − 와 겹쳐 빨간 점이 아홉 개였다. */
function TileEditor({ tiles, sel, onSel, canAdd, here, onAdd, onMove, onRemove }: { tiles: Tile[]; sel: string | null; onSel: (p: string | null) => void; canAdd: boolean; here: string; onAdd: () => void; onMove: (from: number, to: number) => void; onRemove: (path: string) => void }) {
  const grid = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<TileDrag | null>(null);
  /** 끌기로 끝난 누르기는 고르기로 치지 않는다 (pointerup 뒤에 click 이 온다). */
  const dragged = useRef(false);
  const live = drag?.moved ? drag : null;
  /** 끄는 동안 i 번 타일이 설 자리 — 끈 것은 손 자리, 나머지는 옮긴 뒤 차례의 자리. */
  const shift = (i: number): string | undefined => {
    if (!live) return undefined;
    if (i === live.from) return `translate(${live.dx}px, ${live.dy}px)`;
    const j = moveTo(
      tiles.map((_, k) => k),
      live.from,
      live.to,
    ).indexOf(i);
    const a = live.slots[i];
    const b = live.slots[j];
    return j === i ? undefined : `translate(${b.left - a.left}px, ${b.top - a.top}px)`;
  };
  return (
    <div className={"known-grid tile-edit" + (live ? " sorting" : "")} ref={grid}>
      {tiles.map((t, i) => (
        <div key={t.path} className={"tile-wrap" + (live?.from === i ? " lifted" : "")} style={{ transform: shift(i) }}>
          <button
            className={"known-tile" + (sel === t.path ? " picked" : "")}
            title={`${t.path}\n눌러 이름 · 그림 편집 · 끌어 자리 옮기기 (Ctrl+← →)`}
            aria-pressed={sel === t.path}
            onClick={() => {
              if (dragged.current) return void (dragged.current = false);
              onSel(sel === t.path ? null : t.path);
            }}
            onKeyDown={(e) => {
              const d = e.ctrlKey ? (e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0) : 0;
              if (!d) return;
              e.preventDefault();
              e.stopPropagation();
              const to = i + d;
              if (to < 0 || to >= tiles.length) return;
              onMove(i, to);
              requestAnimationFrame(() => grid.current?.querySelectorAll<HTMLElement>(".tile-wrap > .known-tile")[to]?.focus());
            }}
            onPointerDown={(e) => {
              if (e.button !== 0 || !grid.current) return;
              const slots = [...grid.current.querySelectorAll<HTMLElement>(":scope > .tile-wrap")].map((el) => el.getBoundingClientRect());
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrag({ from: i, to: i, dx: 0, dy: 0, x0: e.clientX, y0: e.clientY, slots, moved: false });
            }}
            onPointerMove={(e) =>
              setDrag((d) => {
                if (!d) return d;
                const dx = e.clientX - d.x0;
                const dy = e.clientY - d.y0;
                const moved = d.moved || Math.hypot(dx, dy) > DRAG_START;
                if (!moved) return d;
                // 끄는 타일 가운데에서 가장 가까운 자리가 놓일 차례
                const r = d.slots[d.from];
                const cx = r.left + r.width / 2 + dx;
                const cy = r.top + r.height / 2 + dy;
                let to = d.from;
                let best = Infinity;
                d.slots.forEach((s, k) => {
                  const dist = Math.hypot(s.left + s.width / 2 - cx, s.top + s.height / 2 - cy);
                  if (dist < best) [best, to] = [dist, k];
                });
                return { ...d, dx, dy, moved, to };
              })
            }
            onPointerUp={() => {
              if (drag?.moved) {
                dragged.current = true;
                if (drag.to !== drag.from) onMove(drag.from, drag.to);
              }
              setDrag(null);
            }}
            onLostPointerCapture={() => setDrag(null)}
          >
            <PlaceGlyph kind={t.icon} />
            <span>{t.name}</span>
          </button>
          <button className="tile-x" title="타일에서 제거" aria-label={`${t.name} 타일에서 제거`} onClick={() => onRemove(t.path)}>
            <MinusGlyph />
          </button>
        </div>
      ))}
      <button className="known-tile tile-add" disabled={!canAdd} title={canAdd ? `지금 폴더 추가\n${here}` : "지금 폴더는 이미 타일에 있거나 폴더가 아님"} onClick={onAdd}>
        <span className="tile-plus" aria-hidden="true">
          ＋
        </span>
        <span>지금 폴더</span>
      </button>
    </div>
  );
}

/** 고른 타일 고치기 — 이름(Enter · 칸 밖을 누르면 정함, 비우면 폴더 이름) · 그림 · 제거. 꼬리가 고른 타일의 열을 가리킨다. */
function TileForm({ tile, col, onChange, onRemove, onClose }: { tile: Tile; col: number; onChange: (t: Tile) => void; onRemove: () => void; onClose: () => void }) {
  const [name, setName] = useState(tile.name);
  /** Esc 로 닫을 때 — 닫히며 오는 blur 가 고치던 이름을 저장하지 않게. */
  const cancelled = useRef(false);
  const commit = () => {
    if (cancelled.current) return;
    const v = name.trim() || baseName(tile.path) || tile.path;
    setName(v);
    if (v !== tile.name) onChange({ ...tile, name: v });
  };
  return (
    <div className="tile-form" role="group" aria-label={`${tile.name} 타일 편집`} style={{ "--caret": `${((col + 0.5) / TILE_COLS) * 100}%` } as React.CSSProperties}>
      <input
        className="tile-form-name"
        autoFocus
        value={name}
        spellCheck={false}
        aria-label="이름"
        placeholder={baseName(tile.path)}
        onChange={(e) => setName(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            cancelled.current = true;
            onClose();
          }
        }}
      />
      <div className="tile-icons" role="radiogroup" aria-label="그림">
        {TILE_ICONS.map((k) => (
          <button key={k} role="radio" aria-checked={tile.icon === k} aria-label={ICON_LABEL[k]} title={ICON_LABEL[k]} className={tile.icon === k ? "on" : undefined} onClick={() => onChange({ ...tile, icon: k })}>
            <PlaceGlyph kind={k} size={16} />
          </button>
        ))}
      </div>
      <div className="tile-form-foot">
        <span className="tile-form-path" title={tile.path}>
          {tile.path}
        </span>
        <button className="tile-form-remove" onClick={onRemove}>
          제거
        </button>
      </div>
    </div>
  );
}

/** 드라이브 한 줄 — 문자 · 볼륨 이름 · 남은 용량, 그 밑에 쓴 만큼 찬 띠. 용량을 모르면(네트워크 · CD) 띠 없이 종류만. */
function driveRow(d: Drive, current: string, onGo: (p: string) => void, onGoNewTab: (p: string) => void) {
  const here = norm(d.path) === norm(current);
  const used = d.total > 0 ? 1 - d.free / d.total : 0;
  const low = d.total > 0 && d.free / d.total < LOW_SPACE;
  const kindText = d.kind === "network" ? "네트워크" : d.kind === "cd" ? "CD" : d.kind === "removable" ? "이동식 디스크" : "";
  const sizeText = d.total > 0 ? `${formatBytes(d.free)} 남음 / ${formatBytes(d.total)}` : kindText;
  return (
    <button
      className={"nav-item drive" + (here ? " current" : "")}
      data-drop={d.path}
      title={`${d.label} (${d.path.slice(0, 2)})\n${sizeText}`}
      aria-current={here ? "page" : undefined}
      onClick={(e) => (e.ctrlKey ? onGoNewTab(d.path) : onGo(d.path))}
      onMouseDown={(e) => {
        if (e.button === 1) {
          e.preventDefault();
          onGoNewTab(d.path);
        }
      }}
    >
      <span className="drive-letter">{d.path.slice(0, 2)}</span>
      <span className="drive-label">{d.label}</span>
      <span className={"drive-free" + (low ? " low" : "")}>{d.total > 0 ? `${formatBytes(d.free)}` : kindText}</span>
      {d.total > 0 && (
        <span className={"drive-bar" + (low ? " low" : "")} aria-hidden="true">
          <span style={{ width: `${Math.round(used * 100)}%` }} />
        </span>
      )}
    </button>
  );
}

/** `\\서버` 와 공유 이름을 이은 경로. */
/** 연결할 곳 고르는 판 — 서버(`\\nas`)에서 공유 · 하위 폴더로 내려간다.
 *  at: 지금 보는 폴더 (null 이면 공유 목록) · shares: 서버의 공유 이름 (공유 주소로 들어왔으면 위로 갈 때 묻는다) ·
 *  dirs: 보이는 폴더 경로 (null 이면 읽는 중) · sel: 한 번 눌러 고른 폴더. */
type Browse = { server: string; shares: string[] | null; at: string | null; dirs: string[] | null; sel: string | null; err: string };

/** `\\nas\공유\폴더` → `\\nas`. 네트워크 주소가 아니면(연결한 드라이브 Z:) null. */
const serverOf = (p: string) => /^\\\\[^\\]+/.exec(p)?.[0] ?? null;

/** 판 머리의 지금 자리 — 깊으면 앞을 줄이고 끝 두 마디만 (좁은 왼쪽 열에서 지금 폴더 이름이 보여야 한다). */
/** 고르는 판의 경로 줄 마디. path 가 null 인 마디는 서버(누르면 공유 목록).
 *  `\\nas\공유\자료` → nas · 공유 · 자료 / 공유 목록을 보는 중이면 nas 하나 / 연결한 드라이브 `Z:\자료` → Z: · 자료. */
function crumbsOf(b: Browse): { label: string; path: string | null }[] {
  const host = { label: b.server.replace(/^\\\\/, ""), path: null };
  if (!b.at) return [host];
  const unc = b.at.startsWith("\\\\");
  const parts = b.at.replace(/^\\\\/, "").split("\\").filter(Boolean);
  if (!unc) return parts.map((p, i) => ({ label: p, path: parts.slice(0, i + 1).join("\\") + (i === 0 ? "\\" : "") }));
  return [host, ...parts.slice(1).map((p, i) => ({ label: p, path: `\\\\${parts.slice(0, i + 2).join("\\")}` }))];
}

function shareAt(server: string, share: string): string {
  return `${server.replace(/[\\/]+$/, "")}\\${share}`;
}

/** 연결을 묶는 이름 — \\서버\공유 면 서버 이름, 그 밖에는 드라이브 문자. */
function hostOf(path: string): string {
  const unc = /^[\\/]{2}([^\\/]+)/.exec(path);
  return unc ? unc[1] : path.slice(0, 2);
}

/** 서버 밑 줄에 쓸 이름 — 서버 뒤의 경로 (\\NAS\공유\자료 → 공유\자료). 드라이브 경로면 null — 폴더 이름을 쓴다 (전체 경로는 길어 잘린다). */
function shareOf(path: string): string | null {
  const unc = /^[\\/]{2}[^\\/]+[\\/](.+)$/.exec(path);
  return unc ? unc[1] : null;
}

/** 색인 상태 한 줄 — 「색인 · 파일 128만 개 · 방금」 · 「색인을 만드는 중」. */
function indexLine(h: HubStatus): string {
  const vs = h.index.volumes;
  if (!vs.length) return "색인 없음";
  const files = vs.reduce((n, v) => n + v.files, 0);
  const building = vs.some((v) => v.state === "building" || v.state === "rebuild");
  const oldest = Math.min(...vs.map((v) => v.updated || Date.now()));
  const n = files >= 10000 ? `${Math.round(files / 10000).toLocaleString("ko-KR")}만` : files.toLocaleString("ko-KR");
  return building ? `색인 만드는 중 · 파일 ${n}개` : `색인 · 파일 ${n}개 · ${ago(oldest)}`;
}

function indexTitle(h: HubStatus): string {
  const lines = h.index.volumes.map((v) => `${v.root} ${v.method === "ntfs" ? "MFT" : "직접 읽기"} · ${v.files.toLocaleString("ko-KR")}개 · ${v.state === "ready" ? ago(v.updated) : "만드는 중"}${v.note ? ` · ${v.note}` : ""}`);
  lines.push(h.index.service ? "빠른 색인 서비스 사용" : "앱이 직접 색인");
  if (h.content) lines.push(`문서 본문 ${h.content.indexed.toLocaleString("ko-KR")}개${h.content.queued ? ` · 남은 것 ${h.content.queued.toLocaleString("ko-KR")}` : ""}`);
  return lines.join("\n");
}
