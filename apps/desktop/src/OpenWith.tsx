// 「Excel에서 열기 ▾」 — 미리보기 머리의 원래 앱으로 열기 단추.
//
// 2026.11.30 : 사용자 요청. 「기본 앱으로 열기」 한 단추였던 것을 둘로 나눴다.
//   큰 쪽은 기본 앱의 그림 · 이름을 그대로 단다 — 「기본 앱」이 무엇인지 눌러 보기 전에 안다. 작은 꺾쇠는 열 앱을 고르는 펼침.
//   펼침 맨 아래 「이 꼴은 미리보기 없이 바로 열기」를 두었다 — 엑셀처럼 늘 원래 앱에서 고치는 꼴은 목록에서 바로 열리게 (ViewPrefs.directExts).
//   키: Ctrl+O 기본 앱으로 (Viewer) · 펼침에서 ↑↓ · Enter · Esc.
import { useContext, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { OpenWithApp } from "./api";
import { appsFor, OpenOutCtx, useApps } from "./assoc";

type Props = {
  ext: string;
  onDefault: () => void;
  onApp: (app: OpenWithApp) => void;
  /** Windows 의 「연결 프로그램」 고르기 창. */
  onChoose: () => void;
  /** 이 확장자를 미리보기 없이 바로 열기 — 켜졌는가 · 켜고 끄기. */
  direct: { on: boolean; toggle: () => void };
};

export default function OpenWith(p: Props) {
  const apps = useApps(p.ext);
  const def = apps?.find((a) => a.default);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const ext = p.ext ? `.${p.ext.toLowerCase()}` : "";

  useEffect(() => {
    if (!open) return;
    // 기본 앱은 켠 채로도 바뀐다 — 펼 때마다 뒤에서 다시 묻는다 (달라졌으면 useApps 가 새로 그린다)
    void appsFor(p.ext, true);
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const leave = () => setOpen(false);
    window.addEventListener("mousedown", away, true);
    window.addEventListener("blur", leave);
    box.current?.querySelector<HTMLElement>(".ow-pop [role^=menuitem]")?.focus();
    return () => {
      window.removeEventListener("mousedown", away, true);
      window.removeEventListener("blur", leave);
    };
  }, [open, p.ext]);

  const run = (f: () => void) => {
    setOpen(false);
    f();
  };

  const onKey = (e: ReactKeyboardEvent) => {
    const items = [...(box.current?.querySelectorAll<HTMLElement>(".ow-pop [role^=menuitem]") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      // 보기의 Esc(목록으로)까지 가지 않게 — 펼침만 닫는다
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      more.current?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const d = e.key === "ArrowDown" ? 1 : -1;
      items[(at + d + items.length) % items.length]?.focus();
    } else if (e.key === "Tab") e.preventDefault();
  };

  const label = def ? `${def.name}에서 열기` : "기본 앱으로 열기";
  return (
    <span className={"ow" + (open ? " open" : "")} ref={box} onKeyDown={open ? onKey : undefined}>
      <button className="ow-main" onClick={p.onDefault} title={`${def ? `기본 앱(${def.name})` : "기본 앱"}으로 열기 · Ctrl+O`}>
        {def?.icon ? <img className="ow-icon" src={def.icon} alt="" draggable={false} /> : <ExternalGlyph />}
        <span className="ow-label">{label}</span>
      </button>
      <button
        ref={more}
        className="ow-more"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="열 앱 고르기"
        title="열 앱 고르기"
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2.5 3.75 5 6.25l2.5-2.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="ow-pop" role="menu" aria-label={`${ext} 파일을 열 앱`}>
          <div className="ow-cap">{ext || "이 파일"} 열 앱</div>
          {apps == null && <div className="ow-wait">앱 목록을 읽는 중</div>}
          {apps?.length === 0 && <div className="ow-wait">추천 앱 없음 · 아래에서 고르기</div>}
          {apps?.map((a) => (
            <button key={a.id} role="menuitem" className={"ow-app" + (a.default ? " def" : "")} title={a.id} onClick={() => run(() => (a.default ? p.onDefault() : p.onApp(a)))}>
              {a.icon ? <img className="ow-icon" src={a.icon} alt="" draggable={false} /> : <span className="ow-icon blank" />}
              <span className="ow-name">{a.name}</span>
              {a.default && <span className="ow-tag">기본</span>}
            </button>
          ))}
          <button role="menuitem" className="ow-app ow-other" onClick={() => run(p.onChoose)}>
            <span className="ow-icon blank" />
            <span className="ow-name">다른 앱 선택…</span>
          </button>
          <div className="pop-sep" role="separator" />
          <button role="menuitemcheckbox" aria-checked={p.direct.on} className="ow-direct" onClick={p.direct.toggle}>
            <span className={"ow-box" + (p.direct.on ? " on" : "")} aria-hidden="true">
              {p.direct.on ? "✓" : ""}
            </span>
            <span>
              <span className="ow-direct-t">{ext ? `${ext} 파일` : "이 꼴"}은 미리보기 없이 바로 열기</span>
              <span className="ow-direct-s">목록에서 두 번 누르기 · Enter 로 기본 앱이 바로 열림</span>
            </span>
          </button>
        </div>
      )}
    </span>
  );
}

/** 알림 줄 · 오류 자리의 「Excel에서 열기」 — 보기 머리와 같은 기본 앱으로 바로 넘긴다. */
export function OpenOut({ ext, children }: { ext: string; children?: React.ReactNode }) {
  const run = useContext(OpenOutCtx);
  const def = useApps(ext)?.find((a) => a.default);
  return (
    <button className="act open-out" onClick={run}>
      {def?.icon && <img className="ow-icon" src={def.icon} alt="" draggable={false} />}
      {children ?? (def ? `${def.name}에서 열기` : "기본 앱으로 열기")}
    </button>
  );
}

/** 바깥으로 나가는 화살 — 기본 앱 그림을 아직 못 받았을 때. */
function ExternalGlyph() {
  return (
    <svg className="ow-icon" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M11.5 9.5v3c0 .55-.45 1-1 1h-7c-.55 0-1-.45-1-1v-7c0-.55.45-1 1-1h3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
