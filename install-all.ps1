# Install dependencies, build the app, and launch the Windows desktop app
cd "$PSScriptRoot"
Write-Host 'Installing dependencies...'
npm install --no-audit --no-fund
Write-Host 'Building web assets...'
npm run build:web
Write-Host 'Running the app...'
$exePath = Join-Path $PSScriptRoot 'release\win-unpacked\JarvisAscend.exe'
if (Test-Path $exePath) {
    Start-Process $exePath
    Write-Host "Launched: $exePath"
} else {
    Write-Host 'Could not find release\win-unpacked\JarvisAscend.exe. Build may have failed.' -ForegroundColor Red
}
