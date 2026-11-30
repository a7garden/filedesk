; filedesk 설치 파일 훅 (tauri.release.json 의 bundle.windows.nsis.installerHooks).
;
; 앱을 지울 때 빠른 색인 서비스(fd-indexd)가 깔려 있으면 지울지 묻고, 지운다면 관리자 권한으로 `fd-indexd.exe uninstall` 을 돌린다.
; 서비스는 앱이 「설정 › 색인」에서 따로 깐 것이라(관리자 권한 · Program Files) 사용자 설치인 앱 제거기가 혼자 지우지 못한다.
; 조용한 제거(업데이트가 지난 판을 지울 때)에는 묻지도 지우지도 않는다 — 업데이트 뒤에도 서비스는 그대로 돈다.
; 2026.11.12 : 처음 씀.
;
; 기본 파일 탐색기(설정 › 열기 › 기본 탐색기)를 켜 두었으면 폴더 · 드라이브 · Win+E 를 켜기 전으로 되돌린다.
; 남겨 두면 폴더를 두 번 눌러도 지운 filedesk.exe 를 불러 아무것도 열리지 않는다 — 그래서 조용한 제거에서도 한다.
; 업데이트(/UPDATE · 설치기 안의 $UpdateMode)에서만 건너뛴다. 설치 자리가 같아 새 판이 같은 exe 를 다시 깔고, 되돌리면 업데이트할 때마다 설정이 풀린다.
; 되돌리기는 지우기 전의 filedesk.exe 에 맡긴다 (`--reset-explorer` · fd-shell explorer.rs 의 reset_for) — 이 설치의 exe 를 가리키는 등록만 풀고,
; 켜기 전 값(다른 앱의 Win+E 명령 등)을 돌려놓는 규칙을 여기에 한 벌 더 두지 않으려고. 그 exe 는 창을 띄우지 않고 바로 끝난다.
; 2026.11.30 : 처음 씀. 같은 날 리뷰에서 NSIS 로 쓴 되돌리기를 exe 호출로 바꿨다 (다른 설치를 가리키는 등록까지 지우고, 값이 든 열쇠도 지웠다).

!macro NSIS_HOOK_PREUNINSTALL
  ${If} $UpdateMode <> 1
  ${AndIf} ${FileExists} "$INSTDIR\filedesk.exe"
    ExecWait '"$INSTDIR\filedesk.exe" --reset-explorer'
  ${EndIf}

  IfSilent filedesk_skip_service
  ClearErrors
  ReadRegStr $0 HKLM "SYSTEM\CurrentControlSet\Services\filedesk-index" "ImagePath"
  IfErrors filedesk_skip_service
  StrCmp $0 "" filedesk_skip_service
  MessageBox MB_YESNO|MB_ICONQUESTION "filedesk 빠른 색인 서비스도 지울까요?$\r$\n(관리자 권한을 묻는 창이 뜬다. 아니요를 누르면 서비스는 남는다)" IDNO filedesk_skip_service
  IfFileExists "$INSTDIR\fd-indexd.exe" 0 filedesk_skip_service
  ExecShellWait "runas" "$INSTDIR\fd-indexd.exe" "uninstall" SW_HIDE
  filedesk_skip_service:
!macroend
