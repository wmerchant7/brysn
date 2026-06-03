# Create an iOS PWA package ZIP from the existing web bundle
cd "$PSScriptRoot"
$source = Join-Path $PSScriptRoot 'JarvisAscend-web.zip'
$dest = Join-Path $PSScriptRoot 'JarvisAscend-ios.zip'
if (-Not (Test-Path $source)) {
    Write-Host 'Source package JarvisAscend-web.zip not found.' -ForegroundColor Red
    exit 1
}
Copy-Item -Path $source -Destination $dest -Force
Write-Host "Created iOS package: $dest"
Write-Host 'Use this file to host the iOS PWA or upload to a hosting service.'
