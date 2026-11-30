//! 문서 단위로 묶기 — 한 폴더(와 그 `이전판/`) 또는 그 아래 전부의 파일을 문서 키로 묶고,
//! 판 순서 · 최신판 · 과업 규칙에 어긋난 곳을 판단한다.
//!
//! 규칙의 원본은 과업 지침 「산출물」: 정본 폴더에는 최신판 하나 · 지난 판은 `이전판/` · 판은 하루에 하나.

use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::time::UNIX_EPOCH;

use serde::Serialize;

use crate::docname::{DocName, parse};

/// 지난 판 폴더가 아직 없을 때 새로 만들 이름.
pub const HISTORY_DIR: &str = "이전판";

/// 지난 판 자리로 알아보는 하위 폴더 이름 (대소문자 무시).
/// 2026.11.11 : `이전판` 하나만 알던 것을 넓혔다 — 사람마다 · 조직마다 지난 판 폴더 이름이 다르다 (DESIGN [1-1]).
///              `archive` · `보관` 은 넣지 않는다 — 다 쓴 일을 통째로 두는 자리로 더 많이 써서, 지난 판 옮기기가 그리로 들어가면 놀란다.
/// 2026.11.11 : 리뷰 뒤 `old` · `_old` · `previous` · `versions` · `history` 를 뺐다 — 진짜 자료 폴더 이름으로도 흔해,
///              그 안 파일이 지난 판으로 묶이고 새 판 내기가 막히고 지난 판 옮기기가 그리로 들어갔다. 지난 판이라는 뜻이 분명한 이름만 둔다.
pub const HISTORY_NAMES: &[&str] = &["이전판", "지난판", "구버전", "이전버전", "지난버전", "old versions", "previous versions", "旧版"];

/// 지난 판 폴더 이름인가.
pub fn is_history_name(name: &str) -> bool {
    HISTORY_NAMES.iter().any(|h| h.eq_ignore_ascii_case(name))
}

/// `folder` 에 이미 있는 지난 판 폴더 전부 — 폴더 감시 · 메모 다시 붙이기가 이 폴더들도 본다.
pub fn history_dirs(folder: &Path) -> Vec<PathBuf> {
    std::fs::read_dir(folder)
        .into_iter()
        .flatten()
        .flatten()
        .filter(|e| e.file_type().is_ok_and(|t| t.is_dir()) && is_history_name(&e.file_name().to_string_lossy()))
        .map(|e| e.path())
        .collect()
}

/// `folder` 의 지난 판 폴더 — 이미 있는 것(알아보는 이름 중 하나)을 쓰고, 없으면 `HISTORY_DIR` 로 만들 자리.
pub fn history_dir(folder: &Path) -> PathBuf {
    let found = std::fs::read_dir(folder).ok().and_then(|rd| {
        let mut names: Vec<String> = rd
            .flatten()
            .filter(|e| e.file_type().is_ok_and(|t| t.is_dir()))
            .map(|e| e.file_name().to_string_lossy().into_owned())
            .filter(|n| is_history_name(n))
            .collect();
        // 둘 이상이면 목록 앞의 이름(이 앱의 기본 쪽)을 쓴다 — 매번 같은 폴더로 가야 한다.
        names.sort_by_key(|n| HISTORY_NAMES.iter().position(|h| h.eq_ignore_ascii_case(n)));
        names.into_iter().next()
    });
    folder.join(found.as_deref().unwrap_or(HISTORY_DIR))
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DocFile {
    pub path: String,
    pub name: String,
    pub size: u64,
    pub modified: i64,
    /// `이전판/` 안에 있는가.
    pub in_history: bool,
    pub parsed: DocName,
    /// 옮길 판 — 이전판 밖인데 같은 폴더의 최신판이 아니다. 판 눈금이 경고색으로 칠하는 것은 이것뿐이다.
    pub retire: bool,
    /// 같은 판 번호가 여러 날짜에 있다 (날짜 있는 판끼리만 본다).
    pub dup_ver: bool,
    /// 앞선 날짜의 판보다 번호가 작다 (날짜 있는 판끼리만 본다).
    pub back_order: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DocGroup {
    pub key: String,
    pub title: String,
    /// 최신이 앞. 최신은 날짜 → 판 → 시각 → 수정 시각 순으로 가린다.
    pub files: Vec<DocFile>,
    /// 묶음 전체의 문제 (판 겹침 · 거꾸로 · 정본 자리에 판 여럿).
    pub issues: Vec<String>,
}

/// 같은 판 안에서는 고칠 수 있는 원본(pptx · xlsx · hwpx …)이 pdf 같은 보기용 꼴보다 앞이다.
/// 그러지 않으면 최신판이 pdf 로 잡혀 새 판을 pdf 에서 내게 된다 (2026-11-11 앱 시험에서 잡힘).
pub fn is_rendition(ext: &str) -> bool {
    matches!(ext, "pdf" | "png" | "jpg" | "jpeg" | "mp4" | "zip")
}

/// 사람이 판을 내는 문서 — 판 번호 없이 날짜만 다른 이름도 같은 문서의 판으로 보는 것은 이것뿐이다 (`mark`).
fn is_doc_ext(ext: &str) -> bool {
    matches!(ext, "hwp" | "hwpx" | "doc" | "docx" | "xls" | "xlsx" | "xlsm" | "ppt" | "pptx" | "pdf" | "odt" | "ods" | "odp" | "rtf")
}

fn rank(f: &DocFile) -> (String, Vec<u32>, String, bool, i64) {
    (f.parsed.date.clone(), f.parsed.version.clone(), f.parsed.time.clone(), !is_rendition(&f.parsed.ext), f.modified)
}

/// 판 하나 = 같은 판 번호 · 날짜 · 시각. pptx 와 pdf 처럼 꼴만 다른 것은 한 판으로 센다.
fn edition(f: &DocFile) -> (Vec<u32>, String, String) {
    (f.parsed.version.clone(), f.parsed.date.clone(), f.parsed.time.clone())
}

fn read_files(dir: &Path, in_history: bool, recursive: bool, out: &mut Vec<DocFile>) {
    let Ok(rd) = std::fs::read_dir(dir) else { return };
    for item in rd.flatten() {
        let Ok(meta) = item.metadata() else { continue };
        let name = item.file_name().to_string_lossy().into_owned();
        if name.starts_with('.') || name.starts_with("~$") || name.eq_ignore_ascii_case("desktop.ini") {
            continue; // 숨김 · 오피스 잠금 파일
        }
        let path = item.path();
        if meta.is_dir() {
            let is_hist = is_history_name(&name);
            if is_hist || recursive {
                read_files(&path, in_history || is_hist, recursive, out);
            }
            continue;
        }
        let modified = meta
            .modified()
            .ok()
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as i64)
            .unwrap_or(0);
        out.push(DocFile {
            parsed: parse(&name),
            path: path.to_string_lossy().into_owned(),
            name,
            size: meta.len(),
            modified,
            in_history,
            retire: false,
            dup_ver: false,
            back_order: false,
        });
    }
}

/// `dir` 의 파일(과 `이전판/`)을 문서로 묶는다. `recursive` 면 아래 폴더 전부.
pub fn group_dir(dir: &Path, recursive: bool) -> Vec<DocGroup> {
    let mut files = Vec::new();
    read_files(dir, false, recursive, &mut files);
    group_files(files)
}

pub fn group_files(files: Vec<DocFile>) -> Vec<DocGroup> {
    let mut by: BTreeMap<String, Vec<DocFile>> = BTreeMap::new();
    for f in files {
        by.entry(f.parsed.key.clone()).or_default().push(f);
    }
    let mut out: Vec<DocGroup> = by
        .into_iter()
        .map(|(key, mut files)| {
            files.sort_by(|a, b| rank(b).cmp(&rank(a)));
            mark(&mut files);
            let title = files[0].parsed.title.clone();
            let issues = group_issues(&files);
            DocGroup { key, title, files, issues }
        })
        .collect();
    out.sort_by(|a, b| a.title.cmp(&b.title));
    out
}

/// 최신판 자리에 남은 지난 판 — 최신판과 같은 폴더 · 이전판 밖인데 최신판(과 그 판의 다른 꼴)이 아닌 파일.
/// 「지난 판을 이전판으로」가 옮길 목록이다. 최신판이 이전판 안에만 있으면 옮길 것이 없다.
pub fn stale_in_place(g: &DocGroup) -> Vec<String> {
    let Some(latest) = g.files.first().filter(|f| !f.in_history) else { return Vec::new() };
    let folder = Path::new(&latest.path).parent();
    // 2026.11.30 : 판을 다시 견주지 않고 `mark` 의 표시를 따른다 — 화면의 판 눈금 · 단추 글자(`staleCount`)와 옮길 목록이 같아야 한다.
    g.files
        .iter()
        .filter(|f| f.retire && Path::new(&f.path).parent() == folder)
        .map(|f| f.path.clone())
        .collect()
}

/// 폴더 `dir` 의 문서 `key` 에서 최신판 자리에 남은 지난 판. 화면의 「지난 판을 이전판으로」와 `fd retire --doc` 이 쓴다.
pub fn stale_of(dir: &Path, key: &str) -> Result<Vec<String>, String> {
    let groups = group_dir(dir, false);
    let g = groups.iter().find(|g| g.key == key).ok_or("문서를 찾을 수 없음 · 폴더가 바뀜")?;
    Ok(stale_in_place(g))
}

/// 폴더 `dir` 의 모든 문서에서 최신판 자리에 남은 지난 판 — `(문서 키, 제목, 옮길 파일)`. 옮길 것이 없는 문서는 뺀다.
pub fn stale_all(dir: &Path) -> Vec<(String, String, Vec<String>)> {
    group_dir(dir, false)
        .iter()
        .map(|g| (g.key.clone(), g.title.clone(), stale_in_place(g)))
        .filter(|(_, _, v)| !v.is_empty())
        .collect()
}

/// `paths` 를 `history` 로 옮기면 이름이 겹치는 것 — 이미 같은 이름이 이전판에 있다.
pub fn history_collisions(paths: &[String], history: &Path) -> Vec<String> {
    paths
        .iter()
        .filter_map(|p| Path::new(p).file_name())
        .map(|n| history.join(n))
        .filter(|t| t.exists())
        .map(|t| t.to_string_lossy().into_owned())
        .collect()
}

fn parent_dir(f: &DocFile) -> PathBuf {
    Path::new(&f.path).parent().map(Path::to_path_buf).unwrap_or_default()
}

/// 판 번호와 날짜가 다 있는 파일 — 번호 겹침 · 순서 어긋남은 이것끼리만 본다.
/// 날짜 없는 판은 고친 시각밖에 없어 언제 낸 판인지 믿을 수 없고, 같은 날 시각만 다른 판은 그날 다시 저장한 것으로 본다.
fn is_dated(f: &DocFile) -> bool {
    !f.parsed.version.is_empty() && !f.parsed.date.is_empty()
}

/// 파일마다 옮길 판 · 번호 겹침 · 순서 어긋남 표시를 단다. `files` 는 최신이 앞이어야 한다.
/// 2026.11.12 : 판 눈금(화면)과 문제 문장(여기)이 따로 판단해 어긋났다 — 판단은 여기 한 곳에서 하고, 화면은 이 표시만 칠한다.
fn mark(files: &mut [DocFile]) {
    // 옮길 판 — 폴더마다 이전판 밖 첫 파일이 그 폴더의 최신판이고, 판이 다른 것은 옮길 판이다.
    // 2026.11.30 : 두 가지는 옮길 판으로 보지 않는다 — 시험에서 남의 파일을 이전판으로 옮기는 계획이 나왔다.
    //   · 순번 머리(`별첨1_` · `01_`)가 다른 파일 — 한 폴더에 나란히 있으면 다른 별첨이다 (`별첨1_목록_v1` · `별첨2_목록_v2`).
    //     머리를 떼고 묶는 것은 발송 묶음 사본을 원본과 잇기 위해서라 묶음은 그대로 두고, 최신판은 머리마다 따로 가린다.
    //   · 판 번호 없이 날짜만 있는 문서 밖 파일 — 날마다 쌓이는 사진 · 로그 · 자료(`IMG_20261101_…` · `access_20261101.log`)는 판이 아니다.
    let mut latest: BTreeMap<(PathBuf, String), (Vec<u32>, String, String)> = BTreeMap::new();
    for f in files.iter_mut().filter(|f| !f.in_history) {
        let ed = edition(f);
        let now = latest.entry((parent_dir(f), crate::docname::order_prefix(&f.name).to_string())).or_insert_with(|| ed.clone());
        f.retire = *now != ed && (!f.parsed.version.is_empty() || is_doc_ext(&f.parsed.ext));
    }

    // 같은 판 번호에 날짜가 둘 이상 — 판 번호를 다시 썼다.
    let mut dates_by_ver: BTreeMap<Vec<u32>, Vec<String>> = BTreeMap::new();
    for f in files.iter().filter(|f| is_dated(f)) {
        let d = dates_by_ver.entry(f.parsed.version.clone()).or_default();
        if !d.contains(&f.parsed.date) {
            d.push(f.parsed.date.clone());
        }
    }
    for f in files.iter_mut().filter(|f| is_dated(f)) {
        f.dup_ver = dates_by_ver.get(&f.parsed.version).is_some_and(|d| d.len() > 1);
    }

    // 날짜는 늦은데 판 번호가 작다 — 앞선 날짜의 가장 큰 번호보다 작은 판에 단다.
    let mut order: Vec<usize> = (0..files.len()).filter(|&i| is_dated(&files[i])).collect();
    order.sort_by(|&a, &b| files[a].parsed.date.cmp(&files[b].parsed.date));
    let mut top: Option<Vec<u32>> = None;
    let mut i = 0;
    while i < order.len() {
        let day = files[order[i]].parsed.date.clone();
        let mut j = i;
        let mut day_top: Option<Vec<u32>> = None;
        while j < order.len() && files[order[j]].parsed.date == day {
            let ver = files[order[j]].parsed.version.clone();
            files[order[j]].back_order = top.as_ref().is_some_and(|t| ver < *t);
            if day_top.as_ref().map_or(true, |t| ver > *t) {
                day_top = Some(ver);
            }
            j += 1;
        }
        if day_top > top {
            top = day_top;
        }
        i = j;
    }
}

/// 묶음의 문제 문장 — `mark` 가 단 표시에서 만든다.
fn group_issues(files: &[DocFile]) -> Vec<String> {
    let mut issues = Vec::new();

    let mut dup: BTreeMap<Vec<u32>, Vec<String>> = BTreeMap::new();
    for f in files.iter().filter(|f| f.dup_ver) {
        let d = dup.entry(f.parsed.version.clone()).or_default();
        if !d.contains(&f.parsed.date) {
            d.push(f.parsed.date.clone());
        }
    }
    for (v, mut ds) in dup {
        ds.sort();
        let label = format!("v{}", v.iter().map(|n| n.to_string()).collect::<Vec<_>>().join("."));
        let days: Vec<String> = ds.iter().map(|d| format!("{}-{}", &d[4..6], &d[6..8])).collect();
        issues.push(format!("{label} 날짜가 여럿 ({})", days.join(" · ")));
    }

    if files.iter().any(|f| f.back_order) {
        issues.push("날짜 순서와 판 순서 불일치".into());
    }

    // 정본 자리(이전판 밖)에 판이 여럿 — 옮길 판이 있는 폴더마다, 그 폴더의 판 수를 센다.
    let mut current: BTreeMap<PathBuf, (Vec<(Vec<u32>, String, String)>, bool)> = BTreeMap::new();
    for f in files.iter().filter(|f| !f.in_history) {
        let (eds, retire) = current.entry(parent_dir(f)).or_default();
        let ed = edition(f);
        if !eds.contains(&ed) {
            eds.push(ed);
        }
        *retire |= f.retire;
    }
    for (dir, (eds, retire)) in current {
        if retire {
            let folder = dir.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
            // 2026.11.11 : 「— 최신판 하나만 두고 나머지는 이전판으로」를 뺐다. 화면은 문제 줄 곁의 「지난 판을 이전판으로」 단추가 그 말을 한다.
            issues.push(format!("「{folder}」 폴더에 판이 {}개", eds.len()));
        }
    }
    issues
}

/// 지난 판인가 — 찾기 결과에서 최신판만 남길 때 (`fd query --latest`).
/// 지난 판 폴더 안에 있거나, 같은 폴더의 같은 문서에 더 새 판이 있으면(「옮길 판」) 참이다. 판 꼴이 아닌 파일은 늘 거짓.
/// `seen` 은 폴더 → 그 폴더의 옮길 판(소문자 경로) — 결과 여럿이 한 폴더에 있으면 폴더를 한 번만 읽는다.
/// 2026.11.13 : 에이전트가 「보고서_v2」와 「보고서_v3」를 똑같이 받아 옛 판을 근거로 쓰는 일을 막으려고.
pub fn superseded(path: &Path, seen: &mut BTreeMap<PathBuf, Vec<String>>) -> bool {
    let Some(dir) = path.parent() else { return false };
    if dir.components().any(|c| is_history_name(&c.as_os_str().to_string_lossy())) {
        return true;
    }
    let old = seen.entry(dir.to_path_buf()).or_insert_with(|| {
        group_dir(dir, false).into_iter().flat_map(|g| g.files).filter(|f| f.retire).map(|f| f.path.to_lowercase()).collect()
    });
    old.contains(&path.to_string_lossy().to_lowercase())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn f(name: &str, dir: &str, hist: bool) -> DocFile {
        DocFile {
            parsed: parse(name),
            path: format!("{dir}\\{name}"),
            name: name.into(),
            size: 1,
            modified: 0,
            in_history: hist,
            retire: false,
            dup_ver: false,
            back_order: false,
        }
    }

    #[test]
    fn picks_latest_and_flags_reused_version() {
        let g = group_files(vec![
            f("LDM_D14_공통코드_정의서_v0.3_20261001.xlsx", r"D14\이전판", true),
            f("LDM_D14_공통코드_정의서_v0.3_20261015.xlsx", r"D14\이전판", true),
            f("LDM_D14_공통코드_정의서_v0.2_20261016.xlsx", "D14", false),
        ]);
        assert_eq!(g.len(), 1);
        assert_eq!(g[0].files[0].name, "LDM_D14_공통코드_정의서_v0.2_20261016.xlsx");
        assert!(g[0].issues.iter().any(|i| i.starts_with("v0.3 날짜가 여럿")), "{:?}", g[0].issues);
        assert!(g[0].issues.iter().any(|i| i.contains("불일치")));
    }

    #[test]
    fn source_format_beats_pdf_in_same_edition() {
        let mut pdf = f("보고서_v3_20261101.pdf", "보고", false);
        pdf.modified = 10; // pdf 를 나중에 뽑았어도
        let g = group_files(vec![pdf, f("보고서_v3_20261101.pptx", "보고", false)]);
        assert_eq!(g[0].files[0].name, "보고서_v3_20261101.pptx");
    }

    #[test]
    fn two_current_editions_flagged_but_formats_are_one() {
        let g = group_files(vec![
            f("담당자매뉴얼_v1.1_20261102.pptx", "사용안내", false),
            f("담당자매뉴얼_v1.1_20261102.pdf", "사용안내", false),
        ]);
        assert!(g[0].issues.is_empty(), "{:?}", g[0].issues);
        let g = group_files(vec![
            f("담당자매뉴얼_v1.1_20261102.pptx", "사용안내", false),
            f("담당자매뉴얼_v1.1_20261102.pdf", "사용안내", false),
            f("담당자매뉴얼_v1.0_20261101.pptx", "사용안내", false),
        ]);
        assert!(g[0].issues.iter().any(|i| i.contains("판이 2개")));
        // 옮길 것은 지난 판(v1.0) 하나 — 최신판의 pdf 는 남는다.
        let stale = stale_in_place(&g[0]);
        assert_eq!(stale.len(), 1, "{stale:?}");
        assert!(stale[0].contains("v1.0"));
    }

    fn by_name<'a>(g: &'a DocGroup, part: &str) -> &'a DocFile {
        g.files.iter().find(|f| f.name.contains(part)).unwrap()
    }

    #[test]
    fn retire_marks_only_old_editions_in_place() {
        let g = &group_files(vec![
            f("회의자료_v2_20261005.pptx", "산출물", false),
            f("회의자료_v2_20261005.pdf", "산출물", false),
            f("회의자료_v1_20261001.pptx", "산출물", false),
            f("회의자료_v0_20260901.pptx", r"산출물\이전판", true),
        ])[0];
        assert!(!by_name(g, "v2_20261005.pptx").retire);
        assert!(!by_name(g, "v2_20261005.pdf").retire);
        assert!(by_name(g, "v1_").retire);
        assert!(!by_name(g, "v0_").retire, "이전판 안은 옮길 판이 아니다");
        // 옮기기 단추가 옮기는 것과 같다
        let marked: Vec<String> = g.files.iter().filter(|f| f.retire).map(|f| f.path.clone()).collect();
        assert_eq!(marked, stale_in_place(g));
    }

    #[test]
    fn other_attachments_and_daily_files_are_not_retired() {
        // 나란히 있는 다른 별첨 · 다른 순번은 서로의 지난 판이 아니다
        let g = &group_files(vec![f("별첨1_목록_v1.xlsx", "발송", false), f("별첨2_목록_v2.xlsx", "발송", false)])[0];
        assert!(stale_in_place(g).is_empty(), "{:?}", stale_in_place(g));
        let g = &group_files(vec![f("01_사업계획서_v1.hwpx", "발송", false), f("02_사업계획서_v2.hwpx", "발송", false)])[0];
        assert!(stale_in_place(g).is_empty());
        // 같은 순번끼리는 여전히 판이다
        let g = &group_files(vec![f("별첨1_목록_v1.xlsx", "발송", false), f("별첨1_목록_v2.xlsx", "발송", false)])[0];
        assert_eq!(stale_in_place(g).len(), 1);
        // 날짜만 다른 사진 · 로그는 판이 아니고, 날짜만 다른 문서는 판이다 (`담당자매뉴얼_20261027`)
        for (a, b) in [("IMG_20261101_101010.jpg", "IMG_20261102_090909.jpg"), ("access_20261101.log", "access_20261102.log")] {
            let g = &group_files(vec![f(a, "자료", false), f(b, "자료", false)])[0];
            assert!(stale_in_place(g).is_empty(), "{a}");
            assert!(g.issues.is_empty(), "{:?}", g.issues);
        }
        let g = &group_files(vec![f("매뉴얼_20261027.pptx", "산출물", false), f("매뉴얼_20261101.pptx", "산출물", false)])[0];
        assert_eq!(stale_in_place(g).len(), 1);
    }

    #[test]
    fn dup_and_back_order_mark_the_right_files() {
        let g = &group_files(vec![
            f("D09_v1.6_20261007.xlsx", r"D09\이전판", true),
            f("D09_v1.6_20261015.xlsx", "D09", false),
            f("D09_v1.5_20261010.xlsx", r"D09\이전판", true),
        ])[0];
        assert!(by_name(g, "v1.6_20261007").dup_ver && by_name(g, "v1.6_20261015").dup_ver);
        assert!(!by_name(g, "v1.5").dup_ver);
        // v1.6(10-07) 다음 날짜에 v1.5 — v1.5 만 어긋남
        assert!(by_name(g, "v1.5").back_order);
        assert!(!by_name(g, "v1.6_20261007").back_order && !by_name(g, "v1.6_20261015").back_order);
        assert!(g.issues.iter().any(|i| i.starts_with("v1.6 날짜가 여럿")), "{:?}", g.issues);
        assert!(g.issues.iter().any(|i| i.contains("불일치")));
    }

    #[test]
    fn same_day_or_undated_editions_are_not_problems() {
        // 같은 번호 · 같은 날 · 시각만 다름, 한쪽에만 날짜, 날짜 없는 판이 섞인 순서 — 문제로 보지 않는다
        let g = &group_files(vec![
            f("보고_v3_20261101_0900.pptx", r"보고\이전판", true),
            f("보고_v3_20261101_1700.pptx", "보고", false),
            f("보고_v3.pptx", r"보고\이전판", true),
            f("보고_v1.pptx", r"보고\이전판", true),
        ])[0];
        assert!(g.files.iter().all(|f| !f.dup_ver && !f.back_order), "{:?}", g.files.iter().map(|f| (&f.name, f.dup_ver, f.back_order)).collect::<Vec<_>>());
        assert!(g.issues.is_empty(), "{:?}", g.issues);
    }

    #[test]
    fn one_edition_per_folder_is_fine() {
        let g = &group_files(vec![f("안내_v2_20261102.pptx", "가", false), f("안내_v1_20261101.pptx", "나", false)])[0];
        assert!(g.files.iter().all(|f| !f.retire));
        assert!(g.issues.is_empty(), "{:?}", g.issues);
    }
    #[test]
    fn superseded_marks_older_editions_and_history() {
        let d = std::env::temp_dir().join(format!("fd-sup-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(d.join("이전판")).unwrap();
        for n in ["보고서_v2_20261101.hwpx", "보고서_v3_20261110.hwpx", "메모.txt", "이전판/보고서_v1_20261001.hwpx"] {
            std::fs::write(d.join(n), "x").unwrap();
        }
        let mut seen = BTreeMap::new();
        assert!(superseded(&d.join("보고서_v2_20261101.hwpx"), &mut seen));
        assert!(!superseded(&d.join("보고서_v3_20261110.hwpx"), &mut seen));
        assert!(!superseded(&d.join("메모.txt"), &mut seen));
        assert!(superseded(&d.join("이전판").join("보고서_v1_20261001.hwpx"), &mut seen));
        let _ = std::fs::remove_dir_all(&d);
    }
}
