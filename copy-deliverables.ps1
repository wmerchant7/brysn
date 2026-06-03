$sourceDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$desktop = [Environment]::GetFolderPath('Desktop')
$targetDir = Join-Path $desktop 'JarvisAscend-Exports'
if (-Not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir | Out-Null }
$files = @(
  'JarvisAscend-windows.zip',
  'JarvisAscend-web.zip',
  'JarvisAscend-ios.zip',
  'JarvisAscend-repo.zip',
  'README-IOS.md',
  'README-INSTALLERS.md',
  'README-EXPORT.md',
  'install-all.ps1',
  'package-ios.ps1',
  'export-repo.ps1'
)
foreach ($file in $files) {
  $src = Join-Path $sourceDir $file
  if (Test-Path $src) {
    Copy-Item -Path $src -Destination $targetDir -Force
    Write-Host "Copied $file"
  } else {
    Write-Host "Missing: $file" -ForegroundColor Yellow
  }
}
Write-Host "Deliverables copied to: $targetDir" -ForegroundColor Green
