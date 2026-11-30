// 연결 프로그램 목록 — 확장자마다 한 번 셸에 묻고 기억한다 (fd-shell assoc).
//
// 2026.11.30 : 사용자 요청. 미리보기 머리의 「Excel에서 열기 ▾」와 오른쪽 메뉴 「연결 프로그램」이 같은 목록을 쓴다.
//   묻는 데 수십 ms 가 걸려, 목록에서 파일에 잠시 머물 때 미리 묻는다(warmApps) — 미리보기를 열 때 단추가 이미 앱 이름으로 서 있게.
//   기본 앱은 앱을 켠 채로도 바뀔 수 있어, 펼침을 열 때마다 뒤에서 다시 묻고 달라졌으면 바꿔 그린다.
import { createContext, useEffect, useState } from "react";
import { api, type OpenWithApp } from "./api";

const got = new Map<string, OpenWithApp[]>();
const asking = new Map<string, Promise<OpenWithApp[]>>();
const subs = new Set<() => void>();

/** 이 확장자를 열 수 있는 앱. `fresh` 면 기억한 것이 있어도 다시 묻는다. 실패하면 빈 목록 (단추는 「기본 앱으로 열기」로 남는다). */
export function appsFor(ext: string, fresh = false): Promise<OpenWithApp[]> {
  const e = ext.toLowerCase();
  const have = got.get(e);
  if (have && !fresh) return Promise.resolve(have);
  let job = asking.get(e);
  if (!job) {
    job = api
      .openWithList(e)
      .catch(() => [] as OpenWithApp[])
      .then((list) => {
        asking.delete(e);
        const before = got.get(e);
        got.set(e, list);
        if (JSON.stringify(before) !== JSON.stringify(list)) subs.forEach((f) => f());
        return list;
      });
    asking.set(e, job);
  }
  return job;
}

/** 기억해 둔 것만 — 오른쪽 메뉴처럼 기다릴 수 없는 자리. */
export const cachedApps = (ext: string): OpenWithApp[] | undefined => got.get(ext.toLowerCase());

/** 미리 묻는다 — 목록에서 머문 파일. 기억했으면 하지 않는다. */
export function warmApps(ext: string) {
  if (ext && !got.has(ext.toLowerCase())) void appsFor(ext);
}

/** 이 확장자의 앱 목록 (묻는 중이면 null). 다시 물어 바뀌면 새로 그린다. */
export function useApps(ext: string): OpenWithApp[] | null {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    void appsFor(ext);
    return () => void subs.delete(f);
  }, [ext]);
  return got.get(ext.toLowerCase()) ?? null;
}

/** 「기본 앱으로」를 보기 안 어디서나 부른다 — 오류 · 「끝부분만 표시」 알림 줄이 단추로 바로 넘긴다 (OpenWith.tsx 의 OpenOut).
 *  2026.11.30 : 예전에는 「전체는 「기본 앱으로 열기」」라고 글로만 적어, 머리 오른쪽 끝 단추까지 눈과 손이 가야 했다. */
export const OpenOutCtx = createContext<() => void>(() => {});
