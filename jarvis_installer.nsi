; NSIS installer script for Jarvis — Edit paths and signing as needed
Name "Jarvis — Ascend"
OutFile "JarvisAscend-Installer.exe"
InstallDir "$PROGRAMFILES\\JarvisAscend"
SetCompress auto
SetCompressor lzma

Page directory
Page instfiles

Section "Install"
  SetOutPath "$INSTDIR"
  ; copy all files from the packaged folder. Replace with your packaged folder path when building
  File /r "release\\JarvisAscend-win32-x64\\*"
  CreateShortCut "$DESKTOP\\Jarvis — Ascend.lnk" "$INSTDIR\\JarvisAscend.exe"
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\\Jarvis — Ascend.lnk"
  RMDir /r "$INSTDIR"
SectionEnd
