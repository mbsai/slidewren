; The Windows installer: for one person, without asking for an administrator.
Unicode true
SetCompressor /SOLID lzma
ManifestDPIAware true
!include MUI2.nsh
!include WinVer.nsh
!include x64.nsh
Name "Slidewren"
OutFile "${TO}"
InstallDir "$LOCALAPPDATA\Programs\Slidewren"
InstallDirRegKey HKCU "Software\Slidewren" "Folder"
RequestExecutionLevel user
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\Slidewren"
!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEFINISHPAGE_BITMAP "${ART}/side.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${ART}/side.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "${ART}/top.bmp"
!define MUI_WELCOMEPAGE_TITLE "Slidewren ${VERSION}"
!define MUI_WELCOMEPAGE_TEXT "Make and edit presentations.$\r$\n$\r$\nClose Slidewren first if it is open, then choose Next."
!define MUI_FINISHPAGE_RUN "$INSTDIR\Slidewren.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Slidewren"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "Slidewren"
VIAddVersionKey "FileDescription" "Slidewren Setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" ""

; the document reader needs a part of Windows that came in May 2020
Function .onInit
  ${If} ${RunningX64}
  ${AndIf} ${AtLeastWin10}
  ${AndIf} ${AtLeastBuild} 19041
    Return
  ${EndIf}
  MessageBox MB_OK|MB_ICONSTOP "Slidewren needs a 64-bit Windows 10, version 2004 (May 2020) or newer, or Windows 11." /SD IDOK
  Abort
FunctionEnd

; an open program cannot be replaced
!macro CLOSED un
Function ${un}Closed
  again:
  IfFileExists "$INSTDIR\Slidewren.exe" 0 fine
  ClearErrors
  FileOpen $0 "$INSTDIR\Slidewren.exe" a
  IfErrors 0 free
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Slidewren is still open. Close it, then choose Retry." /SD IDCANCEL IDRETRY again
  Abort
  free:
  FileClose $0
  fine:
FunctionEnd
!macroend
!insertmacro CLOSED ""
!insertmacro CLOSED "un."

Section
  Call Closed
  ; only what an earlier version of Slidewren put there is taken away: its own two folders, and only where Slidewren stands
  IfFileExists "$INSTDIR\Slidewren.exe" 0 +3
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  SetOutPath "$INSTDIR"
  File /r "${FROM}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\Slidewren.lnk" "$INSTDIR\Slidewren.exe"
  CreateShortcut "$DESKTOP\Slidewren.lnk" "$INSTDIR\Slidewren.exe"
  WriteRegStr HKCU "Software\Slidewren" "Folder" "$INSTDIR"
  WriteRegStr HKCU "${UN}" "DisplayName" "Slidewren"
  WriteRegStr HKCU "${UN}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UN}" "Publisher" "Slidewren"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\Slidewren.exe"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UN}" "EstimatedSize" ${KB}
  WriteRegDWORD HKCU "${UN}" "NoModify" 1
  WriteRegDWORD HKCU "${UN}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Call un.Closed
  ; decks, and what Slidewren keeps of them, stay
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  !include "${FILES}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Slidewren.lnk"
  Delete "$DESKTOP\Slidewren.lnk"
  DeleteRegKey HKCU "${UN}"
  DeleteRegKey HKCU "Software\Slidewren"
SectionEnd
