# Export the repository to JarvisAscend-repo.zip, excluding node_modules and build artifacts.
Set-Location "$PSScriptRoot"
$exclude = @(
  'node_modules',
  'release',
  'JarvisAscend-web.zip',
  'JarvisAscend-windows.zip',
  'JarvisAscend-repo.zip',
  'install-output.txt',
  'pack2.txt',
  'pack3.txt',
  'package-log.txt',
  'package-verbose.txt',
  'package-windows-log.txt',
  'test-file.txt',
  'build-ios-status.txt',
  'export-status.txt'
)
$files = Get-ChildItem -Recurse -File | Where-Object {
  $rel = $_.FullName.Substring($PSScriptRoot.Length + 1).Replace('/', '\\')
  -not ($exclude | ForEach-Object { $rel -like "*$_" })
}
$dest = Join-Path $PSScriptRoot 'JarvisAscend-repo.zip'
if (Test-Path $dest) { Remove-Item $dest -Force }
Compress-Archive -LiteralPath $files.FullName -DestinationPath $dest -Force
Write-Host "Created repository export: $dest"
