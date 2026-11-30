//! 연결 프로그램 — 확장자를 열 수 있는 앱 목록과, 고른 앱으로 열기.
//!
//! 2026.11.30 : 사용자 요청. 미리보기 머리의 「기본 앱으로 열기」 옆 펼침에서 열 앱을 바로 고른다.
//! Windows 의 「연결 프로그램」 하위 메뉴와 같은 목록(SHAssocEnumHandlers · 추천만)을 쓴다 — 탐색기와 같은 앱 · 같은 이름이어야 눈이 헤매지 않는다.
//! 「다른 앱 선택…」은 셸 동사 `openas` 가 맡는다 (menu::invoke_verb).

use windows::Win32::System::Com::{CoTaskMemFree, IDataObject};
use windows::Win32::UI::Shell::{
    ASSOC_FILTER_RECOMMENDED, ASSOCF_NONE, ASSOCSTR, ASSOCSTR_EXECUTABLE, ASSOCSTR_FRIENDLYAPPNAME, AssocQueryStringW,
    BHID_DataObject, IAssocHandler, SHAssocEnumHandlers, SHDefExtractIconW, SHLoadIndirectString,
};
use windows::Win32::UI::WindowsAndMessaging::{DestroyIcon, HICON};
use windows::core::{HSTRING, PCWSTR, PWSTR};

use crate::com::shell_item;
use crate::{Result, ShellError};

/// 목록이 길면 펼침이 화면을 덮는다. 탐색기 하위 메뉴도 이 정도에서 끊긴다.
const MAX_HANDLERS: usize = 12;

#[derive(Debug, Clone)]
pub struct Handler {
    /// 다시 고를 때 찾는 열쇠 — 데스크톱 앱은 실행 파일 경로, 스토어 앱은 앱 ID (IAssocHandler::GetName).
    pub id: String,
    /// 「Excel」 · 「사진」 같은 보이는 이름.
    pub name: String,
    /// 지금 이 확장자의 기본 앱인가.
    pub default: bool,
    /// 아이콘 PNG (32px). 못 그리면 None — 화면이 빈 자리로 그린다.
    pub icon: Option<Vec<u8>>,
}

fn take(p: PWSTR) -> String {
    if p.is_null() {
        return String::new();
    }
    let s = unsafe { p.to_string() }.unwrap_or_default();
    unsafe { CoTaskMemFree(Some(p.0 as _)) };
    s
}

fn assoc_str(ext: &str, what: ASSOCSTR) -> String {
    let ext = HSTRING::from(format!(".{ext}"));
    let mut len = 0u32;
    // 길이부터 묻는다 — 경로는 MAX_PATH 를 넘을 수 있다
    let _ = unsafe { AssocQueryStringW(ASSOCF_NONE, what, &ext, PCWSTR::null(), None, &mut len) };
    if len == 0 {
        return String::new();
    }
    let mut buf = vec![0u16; len as usize];
    let ok = unsafe { AssocQueryStringW(ASSOCF_NONE, what, &ext, PCWSTR::null(), Some(PWSTR(buf.as_mut_ptr())), &mut len) };
    if ok.is_err() {
        return String::new();
    }
    let end = buf.iter().position(|&c| c == 0).unwrap_or(buf.len());
    String::from_utf16_lossy(&buf[..end])
}

fn handlers_of(ext: &str) -> Result<Vec<IAssocHandler>> {
    let e = unsafe { SHAssocEnumHandlers(&HSTRING::from(format!(".{ext}")), ASSOC_FILTER_RECOMMENDED) }?;
    let mut out = Vec::new();
    loop {
        let mut one: [Option<IAssocHandler>; 1] = [None];
        let mut got = 0u32;
        let hr = unsafe { e.Next(&mut one, Some(&mut got)) };
        if hr.is_err() || got == 0 {
            break;
        }
        if let Some(h) = one[0].take() {
            out.push(h);
        }
        if out.len() >= 32 {
            break;
        }
    }
    Ok(out)
}

/// 아이콘 자리(`경로,번호` 또는 스토어 앱의 `@{…}` 자원) → PNG.
fn icon_of(h: &IAssocHandler) -> Option<Vec<u8>> {
    let mut loc = PWSTR::null();
    let mut index = 0i32;
    unsafe { h.GetIconLocation(&mut loc, &mut index) }.ok()?;
    let loc = take(loc);
    if loc.is_empty() {
        return None;
    }
    // 스토어 앱 — 자원 문자열을 풀면 그림 파일(png) 경로가 나온다
    if loc.starts_with('@') {
        let mut buf = vec![0u16; 1024];
        unsafe { SHLoadIndirectString(&HSTRING::from(loc.as_str()), &mut buf, None) }.ok()?;
        let end = buf.iter().position(|&c| c == 0).unwrap_or(buf.len());
        let file = String::from_utf16_lossy(&buf[..end]);
        return std::fs::read(file).ok().filter(|b| b.starts_with(b"\x89PNG"));
    }
    let mut large = HICON::default();
    // 높은 16비트 = 작은 아이콘, 낮은 16비트 = 큰 아이콘 크기. 화면은 16~20px 로 그리므로 32px 하나면 고해상도 화면에서도 깨끗하다.
    unsafe { SHDefExtractIconW(&HSTRING::from(loc.as_str()), index, 0, Some(&mut large), None, (16 << 16) | 32) }.ok().ok()?;
    if large.is_invalid() {
        return None;
    }
    let png = crate::icon::hicon_png(large);
    unsafe {
        let _ = DestroyIcon(large);
    }
    png
}

/// `ext`(점 없이)를 열 수 있는 추천 앱. 기본 앱이 맨 앞. STA 스레드에서 부른다.
pub fn handlers(ext: &str) -> Result<Vec<Handler>> {
    let list = handlers_of(ext)?;
    let def_exe = assoc_str(ext, ASSOCSTR_EXECUTABLE).to_lowercase();
    let def_name = assoc_str(ext, ASSOCSTR_FRIENDLYAPPNAME);
    let mut out: Vec<Handler> = Vec::new();
    for h in list {
        let id = take(unsafe { h.GetName() }.unwrap_or(PWSTR::null()));
        let name = take(unsafe { h.GetUIName() }.unwrap_or(PWSTR::null()));
        if id.is_empty() || out.iter().any(|x| x.id.eq_ignore_ascii_case(&id)) {
            continue;
        }
        // 기본 앱 — 데스크톱 앱은 실행 파일 경로로, 스토어 앱(경로가 없다)은 보이는 이름으로 맞춘다
        let default = (!def_exe.is_empty() && id.to_lowercase() == def_exe) || (!def_name.is_empty() && name == def_name);
        out.push(Handler { icon: icon_of(&h), name: if name.is_empty() { id.clone() } else { name }, id, default });
    }
    // 이름으로 겹쳐 둘이 기본이 되면 앞의 것 하나만
    let mut seen = false;
    for h in &mut out {
        if h.default && std::mem::replace(&mut seen, true) {
            h.default = false;
        }
    }
    out.sort_by_key(|h| !h.default);
    out.truncate(MAX_HANDLERS);
    Ok(out)
}

/// `path` 를 `id` 앱으로 연다 (`handlers` 가 준 id). STA 스레드에서 부른다.
pub fn open_with(path: &str, id: &str) -> Result<()> {
    let ext = std::path::Path::new(path).extension().map(|e| e.to_string_lossy().into_owned()).unwrap_or_default();
    let h = handlers_of(&ext)?
        .into_iter()
        .find(|h| take(unsafe { h.GetName() }.unwrap_or(PWSTR::null())).eq_ignore_ascii_case(id))
        .ok_or_else(|| ShellError("그 앱이 더는 이 파일을 열 수 있는 앱 목록에 없음".into()))?;
    let data: IDataObject = unsafe { shell_item(path)?.BindToHandler(None, &BHID_DataObject) }?;
    unsafe { h.Invoke(&data) }?;
    Ok(())
}
