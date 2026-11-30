; filedesk 설치 파일 훅 (tauri.release.json 의 bundle.windows.nsis.installerHooks).
;
; 앱을 지울 때 빠른 색인 서비스(fd-indexd)가 깔려 있으면 지울지 묻고, 지운다면 관리자 권한으로 `fd-indexd.exe uninstall` 을 돌린다.
; 서비스는 앱이 「설정 › 색인」에서 따로 깐 것이라(관리자 권한 · Program Files) 사용자 설치인 앱 제거기가 혼자 지우지 못한다.
; 조용한 제거(업데이트가 지난 판을 지울 때)에는 묻지도 지우지도 않는다 — 업데이트 뒤에도 서비스는 그대로 돈다.
; 2026.11.12 : 처음 씀.
;
; 기본 파일 탐색기(설정 › 열기 › 기본 탐색기)를 켜 두었으면 폴더 · 드라이브 · Win+E 를 Windows 탐색기로 되돌린다 (fd-shell explorer.rs 의 disable 과 같은 일).
; 남겨 두면 폴더를 두 번 눌러도 지운 filedesk.exe 를 불러 아무것도 열리지 않는다 — 그래서 조용한 제거에서도 한다.
; 업데이트(/UPDATE · 설치기 안의 $UpdateMode)에서만 건너뛴다. 설치 자리가 같아 새 판이 같은 exe 를 다시 깔고, 되돌리면 업데이트할 때마다 설정이 풀린다.
; 2026.11.30 : 처음 씀.

!macro FILEDESK_RESTORE_EXPLORER CLASS
  ReadRegStr $0 HKCU "Software\Classes\${CLASS}\shell" ""
  ${If} $0 == "filedesk"
    ReadRegStr $1 HKCU "Software\Classes\${CLASS}\shell\filedesk" "fdPrev"
    ${If} $1 == ""
      DeleteRegValue HKCU "Software\Classes\${CLASS}\shell" ""
    ${Else}
      WriteRegStr HKCU "Software\Classes\${CLASS}\shell" "" $1
    ${EndIf}
  ${EndIf}
  DeleteRegKey HKCU "Software\Classes\${CLASS}\shell\filedesk"
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  ${If} $UpdateMode <> 1
    !insertmacro FILEDESK_RESTORE_EXPLORER "Directory"
    !insertmacro FILEDESK_RESTORE_EXPLORER "Drive"
    ; Win+E — 우리가 쓴 명령일 때만 (다른 앱이 덮어썼으면 그대로 둔다). 빈 윗 열쇠는 ifempty 로만 걷는다.
    ReadRegStr $0 HKCU "Software\Classes\CLSID\{52205fd8-5dfb-447d-801a-d0b52f2e83e1}\shell\opennewwindow\command" ""
    ${If} $0 == '"$INSTDIR\filedesk.exe"'
      DeleteRegKey HKCU "Software\Classes\CLSID\{52205fd8-5dfb-447d-801a-d0b52f2e83e1}\shell\opennewwindow"
      DeleteRegKey /ifempty HKCU "Software\Classes\CLSID\{52205fd8-5dfb-447d-801a-d0b52f2e83e1}\shell"
      DeleteRegKey /ifempty HKCU "Software\Classes\CLSID\{52205fd8-5dfb-447d-801a-d0b52f2e83e1}"
    ${EndIf}
    System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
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
