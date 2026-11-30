//! 기본 파일 탐색기 — 폴더 · 드라이브를 여는 기본 동작과 Win+E 를 filedesk 로 돌린다.
//!
//! 2026.11.30 : 사용자 요청 「기본 파일 탐색기로 설정할 수 있도록 설정에서 지원」.
//! 바꾸는 자리는 모두 `HKCU\Software\Classes` 다 — 이 사용자에게만 걸리고 관리자 권한이 필요 없다. 끄면 원래대로 돌린다.
//!   `Directory\shell` · `Drive\shell` 의 기본 동사를 `filedesk` 로 — 바탕화면 · 다른 앱 · 탐색기 안에서 폴더 · 드라이브를 열면 filedesk 가 연다.
//!   `CLSID\{52205fd8-…}\shell\opennewwindow\command` — Win+E. 탐색기의 「새 창」 명령을 HKCU 에서 덮는다.
//! 휴지통 · 제어판 같은 가상 폴더는 `Directory` 가 아니라 그대로 탐색기가 연다 — filedesk 가 보일 수 없는 곳이다.
//! 켜기 전 값(다른 탐색기 대체 앱이 걸어 둔 기본 동사 · Win+E 명령)은 `fdPrev…` 값에 적어 두었다가 끌 때 돌려놓는다.
//! 앱을 지울 때는 제거기가 `filedesk.exe --reset-explorer` 로 `reset_for` 를 부른다 (installer-hooks.nsh) —
//!   남겨 두면 폴더를 두 번 눌러도 지운 exe 를 불러 열리지 않는다. 되돌리는 규칙을 NSIS 에 한 벌 더 두지 않으려고 이 파일 하나로 모았다.

use std::path::Path;

use windows::Win32::Foundation::ERROR_SUCCESS;
use windows::Win32::System::Registry::{
    HKEY, HKEY_CURRENT_USER, KEY_READ, KEY_WRITE, REG_OPTION_NON_VOLATILE, REG_SZ, RRF_RT_REG_SZ, RegCloseKey, RegCreateKeyExW, RegDeleteKeyValueW,
    RegDeleteKeyW, RegDeleteTreeW, RegGetValueW, RegOpenKeyExW, RegQueryInfoKeyW, RegSetValueExW,
};
use windows::Win32::UI::Shell::{SHCNE_ASSOCCHANGED, SHCNF_IDLIST, SHChangeNotify};
use windows::core::{HSTRING, PCWSTR};

use crate::{Result, ShellError};

/// 기본 동사 이름.
const VERB: &str = "filedesk";
/// 폴더 · 드라이브 종류. 둘 다 같은 동사를 단다.
const CLASSES: [&str; 2] = ["Directory", "Drive"];
/// Win+E 가 여는 셸 객체 (`explorer.exe` 를 인자 없이 켰을 때와 같은 자리).
const WIN_E: &str = r"Software\Classes\CLSID\{52205fd8-5dfb-447d-801a-d0b52f2e83e1}";
/// 켜기 전 기본 동사를 적어 두는 값 이름 (`<종류>\shell\filedesk`).
const PREV: &str = "fdPrev";
/// Win+E 의 켜기 전 값 — `…\opennewwindow` 열쇠에 적는다. `SAVED` 가 있어야 앞의 둘을 믿는다 (명령이 없던 PC 와 가르려고).
const PREV_SAVED: &str = "fdPrevSaved";
const PREV_CMD: &str = "fdPrevCommand";
const PREV_DELEGATE: &str = "fdPrevDelegate";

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

fn win_e_open() -> String {
    format!(r"{WIN_E}\shell\opennewwindow")
}

fn win_e_cmd() -> String {
    format!(r"{WIN_E}\shell\opennewwindow\command")
}

/// HKCU 아래 글 값 하나. 값 이름이 빈 글이면 기본값. 값이 없으면 None (빈 글 값은 Some("")).
fn get(sub: &str, name: &str) -> Option<String> {
    let (sub, name) = (HSTRING::from(sub), HSTRING::from(name));
    let mut len = 0u32;
    if unsafe { RegGetValueW(HKEY_CURRENT_USER, &sub, &name, RRF_RT_REG_SZ, None, None, Some(&mut len)) } != ERROR_SUCCESS {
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

/// 값 하나를 지운다. 값 이름이 빈 글이면 기본값. 없으면 그냥 넘어간다.
fn unset(sub: &str, name: &str) {
    unsafe {
        let _ = RegDeleteKeyValueW(HKEY_CURRENT_USER, &HSTRING::from(sub), &HSTRING::from(name));
    }
}

/// 하위 열쇠도 값도 없는 열쇠만 지운다 — 다른 앱 · 사람이 넣어 둔 것이 하나라도 있으면 남긴다.
/// RegDeleteKeyW 는 하위 열쇠만 보고 값이 든 열쇠는 지워 버리므로 먼저 센다.
fn prune(sub: &str) {
    let mut key = HKEY::default();
    if unsafe { RegOpenKeyExW(HKEY_CURRENT_USER, &HSTRING::from(sub), None, KEY_READ, &mut key) } != ERROR_SUCCESS {
        return;
    }
    let (mut keys, mut values) = (0u32, 0u32);
    let r = unsafe { RegQueryInfoKeyW(key, None, None, None, Some(&mut keys), None, None, Some(&mut values), None, None, None, None) };
    unsafe {
        let _ = RegCloseKey(key);
    }
    if r == ERROR_SUCCESS && keys == 0 && values == 0 {
        unsafe {
            let _ = RegDeleteKeyW(HKEY_CURRENT_USER, &HSTRING::from(sub));
        }
    }
}

/// 명령 글의 첫 토막 — `"C:\…\filedesk.exe" "%1"` → `C:\…\filedesk.exe`.
fn exe_of(command: &str) -> String {
    let c = command.trim();
    match c.strip_prefix('"') {
        Some(rest) => rest.split('"').next().unwrap_or("").to_string(),
        None => c.split(' ').next().unwrap_or("").to_string(),
    }
}

/// 두 exe 경로가 같은가 — Windows 경로는 대소문자를 가리지 않는다 (`Path::eq` 는 가린다).
pub fn same_exe(a: &str, b: &Path) -> bool {
    a.trim_end_matches('\\').to_lowercase() == b.to_string_lossy().trim_end_matches('\\').to_lowercase()
}

/// 이 명령이 filedesk 것인가 — `want` 가 있으면 그 exe 만, 없으면 어느 자리의 filedesk.exe 든.
fn ours(command: Option<String>, want: Option<&Path>) -> bool {
    let Some(c) = command else { return false };
    let exe = exe_of(&c);
    match want {
        Some(w) => same_exe(&exe, w),
        None => exe.to_lowercase().ends_with("filedesk.exe"),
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
    // Win+E — 다른 앱이 걸어 둔 명령이 있으면 적어 둔다. 이미 우리 것이거나 적어 둔 것이 있으면 다시 적지 않는다.
    let (open, cmd) = (win_e_open(), win_e_cmd());
    let now = get(&cmd, "");
    if get(&open, PREV_SAVED).is_none() && !ours(now.clone(), None) {
        if let Some(c) = now {
            set(&open, PREV_CMD, &c)?;
            if let Some(d) = get(&cmd, "DelegateExecute") {
                set(&open, PREV_DELEGATE, &d)?;
            }
            set(&open, PREV_SAVED, "1")?;
        }
    }
    set(&cmd, "", &format!("\"{exe}\""))?;
    // 이 값이 있어야 위 명령을 쓴다 — 없으면 셸이 원래의 COM 처리기(탐색기)를 부른다
    set(&cmd, "DelegateExecute", "")?;
    notify();
    Ok(())
}

/// 원래대로 — 탐색기(또는 켜기 전에 걸려 있던 앱)가 다시 폴더를 연다. 설정에서 끌 때. 어느 자리의 filedesk 를 가리키든 푼다.
pub fn disable() -> Result<()> {
    reset_for(None)
}

/// `exe` 를 가리키는 것만 원래대로 — 앱을 지울 때. 다른 자리(개발판 · 다른 설치)의 filedesk 를 가리키면 그대로 둔다.
/// `None` 이면 어느 filedesk 든.
pub fn reset_for(exe: Option<&Path>) -> Result<()> {
    for class in CLASSES {
        let shell = shell_key(class);
        let verb = format!(r"{shell}\{VERB}");
        if exe.is_some() && !ours(get(&format!(r"{verb}\command"), ""), exe) {
            continue;
        }
        if get(&shell, "").is_some_and(|v| v.eq_ignore_ascii_case(VERB)) {
            match get(&verb, PREV).filter(|p| !p.is_empty()) {
                Some(p) => set(&shell, "", &p)?,
                None => unset(&shell, ""),
            }
        }
        unsafe {
            let _ = RegDeleteTreeW(HKEY_CURRENT_USER, &HSTRING::from(verb.as_str()));
        }
    }
    // Win+E — 우리 명령일 때만. 적어 둔 앞 값이 있으면 돌려놓고, 없으면 우리가 쓴 값만 지운 뒤 빈 열쇠를 아래부터 걷는다.
    let (open, cmd) = (win_e_open(), win_e_cmd());
    if ours(get(&cmd, ""), exe) {
        if get(&open, PREV_SAVED).is_some() {
            set(&cmd, "", &get(&open, PREV_CMD).unwrap_or_default())?;
            match get(&open, PREV_DELEGATE) {
                Some(d) => set(&cmd, "DelegateExecute", &d)?,
                None => unset(&cmd, "DelegateExecute"),
            }
        } else {
            unset(&cmd, "");
            unset(&cmd, "DelegateExecute");
        }
        for v in [PREV_SAVED, PREV_CMD, PREV_DELEGATE] {
            unset(&open, v);
        }
        for k in [cmd, open, format!(r"{WIN_E}\shell"), WIN_E.to_string()] {
            prune(&k);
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
        assert!(same_exe(r"c:\users\a\filedesk.exe", Path::new(r"C:\Users\A\filedesk.exe")));
        assert!(ours(Some(r#""C:\X\FileDesk.exe" "%1""#.into()), None));
        assert!(!ours(Some(r#""C:\X\filedesk.exe""#.into()), Some(Path::new(r"D:\Y\filedesk.exe"))));
    }

    /// 이 PC 의 HKCU 를 실제로 켰다 끈다 — 손으로만 돌린다 (`cargo test -p fd-shell --lib explorer -- --ignored --test-threads=1`).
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
        // 다른 exe 로 지우면 손대지 않는다 (제거기가 다른 설치의 등록을 지우지 않게)
        reset_for(Some(Path::new(r"D:\다른\filedesk.exe"))).unwrap();
        assert!(status().on);
        // 대소문자만 다른 같은 exe 면 지운다
        reset_for(Some(Path::new(r"c:\시험\FILEDESK.exe"))).unwrap();
        let after: Vec<_> = CLASSES.iter().map(|c| get(&shell_key(c), "")).collect();
        assert_eq!(before, after);
        assert!(!status().on);
        assert!(get(&win_e_cmd(), "").is_none());
    }

    /// Win+E 에 다른 앱의 명령 · 이름 값이 있던 PC — 끄면 그대로 돌아오고 그 열쇠는 남는다.
    #[test]
    #[ignore]
    fn roundtrip_keeps_other_win_e() {
        assert!(get(&win_e_cmd(), "").is_none(), "Win+E 가 이미 바뀐 PC 에서는 돌리지 않는다");
        set(&win_e_cmd(), "", r#""C:\다른앱\other.exe""#).unwrap();
        set(&win_e_cmd(), "DelegateExecute", "").unwrap();
        set(WIN_E, "", "시험 이름").unwrap();
        enable(Path::new(r"C:\시험\filedesk.exe")).unwrap();
        assert_eq!(exe_of(&get(&win_e_cmd(), "").unwrap()), r"C:\시험\filedesk.exe");
        disable().unwrap();
        assert_eq!(get(&win_e_cmd(), "").as_deref(), Some(r#""C:\다른앱\other.exe""#));
        assert_eq!(get(&win_e_cmd(), "DelegateExecute").as_deref(), Some(""));
        assert_eq!(get(WIN_E, "").as_deref(), Some("시험 이름"));
        assert!(get(&win_e_open(), PREV_SAVED).is_none());
        unsafe {
            let _ = RegDeleteTreeW(HKEY_CURRENT_USER, &HSTRING::from(WIN_E));
            let _ = RegDeleteKeyW(HKEY_CURRENT_USER, &HSTRING::from(WIN_E));
        }
    }
}
