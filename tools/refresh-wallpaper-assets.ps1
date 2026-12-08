$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$wallpaperRoot = Join-Path $projectRoot "downloads\wallpapers"
$previewRoot = Join-Path $wallpaperRoot "previews"
$downloadsRoot = Join-Path $projectRoot "downloads"
$zipPath = Join-Path $downloadsRoot "all-wallpapers.zip"
$temporaryZip = Join-Path $downloadsRoot "all-wallpapers.rebuilding.zip"
$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue

if (-not $ffmpeg) {
  throw "FFmpeg is required. Install it and add ffmpeg to PATH, then run this again."
}

New-Item -ItemType Directory -Path $previewRoot -Force | Out-Null
$previewPrefix = $previewRoot.TrimEnd('\') + '\'
$wallpapers = Get-ChildItem -LiteralPath $wallpaperRoot -Recurse -File -Filter "*.webp" |
  Where-Object { -not $_.FullName.StartsWith($previewPrefix, [StringComparison]::OrdinalIgnoreCase) }

foreach ($wallpaper in $wallpapers) {
  $relativePath = $wallpaper.FullName.Substring($wallpaperRoot.TrimEnd('\').Length + 1)
  $previewPath = Join-Path $previewRoot $relativePath
  $previewDirectory = Split-Path -Parent $previewPath
  New-Item -ItemType Directory -Path $previewDirectory -Force | Out-Null

  & $ffmpeg.Source -hide_banner -loglevel error -y -i $wallpaper.FullName `
    -vf "scale=w='min(720,iw)':h='min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos" `
    -frames:v 1 -c:v libwebp -q:v 78 -compression_level 4 -map_metadata -1 $previewPath
  if ($LASTEXITCODE -ne 0) {
    throw "Could not create a preview for $($wallpaper.Name). The full image is unchanged."
  }
}

if (Test-Path -LiteralPath $temporaryZip) {
  Remove-Item -LiteralPath $temporaryZip -Force
}
$collections = @("cars", "desktop", "ios") |
  ForEach-Object { Join-Path $wallpaperRoot $_ } |
  Where-Object { Test-Path -LiteralPath $_ }
if ($collections.Count -eq 0) {
  throw "No wallpaper collections were found in downloads\wallpapers."
}

Compress-Archive -Path $collections -DestinationPath $temporaryZip -CompressionLevel Fastest -Force
Move-Item -LiteralPath $temporaryZip -Destination $zipPath -Force

$previewSize = (Get-ChildItem -LiteralPath $previewRoot -Recurse -File | Measure-Object Length -Sum).Sum
Write-Host "Created $($wallpapers.Count) fast previews ($([math]::Round($previewSize / 1MB, 2)) MB total)."
Write-Host "Updated downloads\all-wallpapers.zip with the full-quality files."
