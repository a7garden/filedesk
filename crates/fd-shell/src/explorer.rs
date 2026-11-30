//! 기본 파일 탐색기 — 폴더 · 드라이브를 여는 기본 동작과 Win+E 를 filedesk 로 돌린다.
//!
//! 2026.11.30 : 사용자 요청 「기본 파일 탐색기로 설정할 수 있도록 설정에서 지원」.
//! 바꾸는 자리는 모두 `HKCU\Software\Classes` 다 — 이 사용자에게만 걸리고 관리자 권한이 필요 없다. 끄면 원래대로 돌린다.
//!   `Directory\shell` · `Drive\shell` 의 기본 동사를 `filedesk` 로 — 바탕화면 · 다른 앱 · 탐색기 안에서 폴더 · 드라이브를 열면 filedesk 가 연다.
//!   `CLSID\{52205fd8-…}\shell\opennewwindow\command` — Win+E. 탐색기의 「새 창」 명령을 HKCU 에서 덮는다.
//! 휴지통 · 제어판 같은 가상 폴더는 `Directory` 가 아니라 그대로 탐색기가 연다 — filedesk 가 보일 수 없는 곳이다.
//! 켜기 전의 기본 동사(다른 탐색기 대체 앱 등)는 `fdPrev` 값에 적어 두었다가 끌 때 돌려놓는다.
//! 앱을 지우면 설치 파일 훅(`installer-hooks.nsh`)이 같은 자리를 지운다 — 남겨 두면 폴더를 두 번 눌러도 없는 exe 를 부르며 열리지 않는다.

use std::path::Path;

use windows::Win32::Foundation::ERROR_SUCCESS;
use windows::Win32::System::Registry::{
    HKEY, HKEY_CURRENT_USER, KEY_READ, KEY_WRITE, REG_OPTION_NON_VOLATILE, REG_SZ, RRF_RT_REG_SZ, RegCloseKey, RegCreateKeyExW, RegDeleteKeyValueW,
    RegDeleteKeyW, RegDeleteTreeW, RegGetValueW, RegSetValueExW,
};
use windows::Win32::UI::Shell::{SHCNE_ASSOCCHANGED, SHCNF_IDLIST, SHChangeNotify};
use windows::core::{HSTRING, PCWSTR};

use crate::{Result, ShellError};

/// 기본 동사 이름 — 설치 파일 훅도 이 이름으로 찾아 지운다.
const VERB: &str = "filedesk";
/// 폴더 · 드라이브 종류. 둘 다 같은 동사를 단다.
const CLASSES: [&str; 2] = ["Directory", "Drive"];
/// Win+E 가 여는 셸 객체 (`explorer.exe` 를 인자 없이 켰을 때와 같은 자리).
const WIN_E: &str = r"Software\Classes\CLSID\{52205fd8-5dfb-447d-801a-d0b52f2e83e1}";
/// 켜기 전 기본 동사를 적어 두는 값 이름 (`<종류>\shell\filedesk`).
const PREV: &str = "fdPrev";

#[derive(Debug, Clone)]
pub struct Status {
    /// 폴더를 열면 filedesk 가 여는가 (`Directory\shell` 의 기본 동사).
    pub on: bool,
    /// 등록된 명령이 부르는 exe — 이 앱과 다르면 다른 자리(개발판 · 옮긴 설치)를 가리키는 것이다.
    pub exe: Option<String>,
}

fn shell_key(class: &str) -> String {
    format!(r"Software\Classes\{class}\shell")
}

/// HKCU 아래 글 값 하나. 값 이름이 빈 글이면 기본값.
fn get(sub: &str, name: &str) -> Option<String> {
    let (sub, name) = (HSTRING::from(sub), HSTRING::from(name));
    let mut len = 0u32;
    if unsafe { RegGetValueW(HKEY_CURRENT_USER, &sub, &name, RRF_RT_REG_SZ, None, None, Some(&mut len)) } != ERROR_SUCCESS || len == 0 {
        return None;
    }
    let mut buf = vec![0u16; len as usize / 2 + 1];
    if unsafe { RegGetValueW(HKEY_CURRENT_USER, &sub, &name, RRF_RT_REG_SZ, None, Some(buf.as_mut_ptr() as _), Some(&mut len)) } != ERROR_SUCCESS {
        return None;
    }
    let end = buf.iter().position(|&c| c == 0).unwrap_or(buf.len());
    Some(String::from_utf16_lossy(&buf[..end]))
}

/// HKCU 아래 글 값 하나를 쓴다 (열쇠가 없으면 만든다).
fn set(sub: &str, name: &str, value: &str) -> Result<()> {
    let mut key = HKEY::default();
    let r = unsafe { RegCreateKeyExW(HKEY_CURRENT_USER, &HSTRING::from(sub), None, PCWSTR::null(), REG_OPTION_NON_VOLATILE, KEY_READ | KEY_WRITE, None, &mut key, None) };
    if r != ERROR_SUCCESS {
        return Err(ShellError(format!("레지스트리 열쇠를 만들지 못함: {sub} ({})", r.0)));
    }
    let data: Vec<u8> = value.encode_utf16().chain([0]).flat_map(u16::to_le_bytes).collect();
    let r = unsafe { RegSetValueExW(key, &HSTRING::from(name), None, REG_SZ, Some(&data)) };
    unsafe {
        let _ = RegCloseKey(key);
    }
    if r != ERROR_SUCCESS {
        return Err(ShellError(format!("레지스트리 값을 쓰지 못함: {sub} ({})", r.0)));
    }
    Ok(())
}

/// 명령 글의 첫 토막 — `"C:\…\filedesk.exe" "%1"` → `C:\…\filedesk.exe`.
fn exe_of(command: &str) -> String {
    let c = command.trim();
    match c.strip_prefix('"') {
        Some(rest) => rest.split('"').next().unwrap_or("").to_string(),
        None => c.split(' ').next().unwrap_or("").to_string(),
    }
}

/// 연결 정보가 바뀌었다고 셸에 알린다 — 열려 있는 탐색기 · 바탕화면이 다시 읽는다.
fn notify() {
    unsafe { SHChangeNotify(SHCNE_ASSOCCHANGED, SHCNF_IDLIST, None, None) };
}

pub fn status() -> Status {
    let on = get(&shell_key("Directory"), "").is_some_and(|v| v.eq_ignore_ascii_case(VERB));
    let exe = get(&format!(r"{}\{VERB}\command", shell_key("Directory")), "").map(|c| exe_of(&c));
    Status { on, exe }
}

/// `exe` 를 기본 파일 탐색기로 단다. 이미 켜져 있으면 명령만 이 exe 로 고쳐 쓴다.
pub fn enable(exe: &Path) -> Result<()> {
    let exe = exe.to_string_lossy();
    for class in CLASSES {
        let shell = shell_key(class);
        let verb = format!(r"{shell}\{VERB}");
        // 지난 기본 동사 — 이미 우리 것이면 적어 둔 것을 그대로 둔다 (다시 켤 때 `filedesk` 를 「지난 것」으로 덮지 않게)
        let prev = get(&shell, "").unwrap_or_default();
        if !prev.eq_ignore_ascii_case(VERB) {
            set(&verb, PREV, &prev)?;
        }
        set(&verb, "", "filedesk 에서 열기")?;
        set(&verb, "Icon", &format!("\"{exe}\",0"))?;
        set(&format!(r"{verb}\command"), "", &format!("\"{exe}\" \"%1\""))?;
        set(&shell, "", VERB)?;
    }
    let cmd = format!(r"{WIN_E}\shell\opennewwindow\command");
    set(&cmd, "", &format!("\"{exe}\""))?;
    // 이 값이 있어야 위 명령을 쓴다 — 없으면 셸이 원래의 COM 처리기(탐색기)를 부른다
    set(&cmd, "DelegateExecute", "")?;
    notify();
    Ok(())
}

/// 원래대로 — 탐색기가 다시 폴더를 연다.
pub fn disable() -> Result<()> {
    for class in CLASSES {
        let shell = shell_key(class);
        let verb = format!(r"{shell}\{VERB}");
        if get(&shell, "").is_some_and(|v| v.eq_ignore_ascii_case(VERB)) {
            match get(&verb, PREV).filter(|p| !p.is_empty()) {
                Some(p) => set(&shell, "", &p)?,
                None => unsafe {
                    let _ = RegDeleteKeyValueW(HKEY_CURRENT_USER, &HSTRING::from(shell.as_str()), PCWSTR::null());
                },
            }
        }
        unsafe {
            let _ = RegDeleteTreeW(HKEY_CURRENT_USER, &HSTRING::from(verb.as_str()));
        }
    }
    // Win+E — 우리가 쓴 명령일 때만 지운다. 빈 윗 열쇠는 걷되, 다른 것이 든 열쇠는 RegDeleteKeyW 가 지우지 않는다.
    let cmd = format!(r"{WIN_E}\shell\opennewwindow\command");
    if get(&cmd, "").is_some_and(|c| exe_of(&c).to_ascii_lowercase().ends_with("filedesk.exe")) {
        unsafe {
            let _ = RegDeleteTreeW(HKEY_CURRENT_USER, &HSTRING::from(format!(r"{WIN_E}\shell\opennewwindow")));
            let _ = RegDeleteKeyW(HKEY_CURRENT_USER, &HSTRING::from(format!(r"{WIN_E}\shell")));
            let _ = RegDeleteKeyW(HKEY_CURRENT_USER, &HSTRING::from(WIN_E));
        }
    }
    notify();
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exe_from_command() {
        assert_eq!(exe_of(r#""C:\Program Files\filedesk\filedesk.exe" "%1""#), r"C:\Program Files\filedesk\filedesk.exe");
        assert_eq!(exe_of(r"C:\fd\filedesk.exe %1"), r"C:\fd\filedesk.exe");
    }

    /// 이 PC 의 HKCU 를 실제로 켰다 끈다 — 손으로만 돌린다 (`cargo test -p fd-shell --lib explorer -- --ignored`).
    /// 켜 두었던 PC 에서 돌리면 끄고 끝나니 다시 켜야 한다.
    #[test]
    #[ignore]
    fn roundtrip() {
        let before: Vec<_> = CLASSES.iter().map(|c| get(&shell_key(c), "")).collect();
        enable(Path::new(r"C:\시험\filedesk.exe")).unwrap();
        let s = status();
        assert!(s.on);
        assert_eq!(s.exe.as_deref(), Some(r"C:\시험\filedesk.exe"));
        // 두 번 켜도 지난 동사를 `filedesk` 로 덮지 않는다
        enable(Path::new(r"C:\시험\filedesk.exe")).unwrap();
        disable().unwrap();
        let after: Vec<_> = CLASSES.iter().map(|c| get(&shell_key(c), "")).collect();
        assert_eq!(before, after);
        assert!(!status().on);
        assert!(get(&format!(r"{WIN_E}\shell\opennewwindow\command"), "").is_none());
    }
}
