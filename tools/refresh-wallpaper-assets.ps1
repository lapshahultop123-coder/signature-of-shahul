$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$wallpaperRoot = Join-Path $projectRoot "downloads\wallpapers"
$previewRoot = Join-Path $wallpaperRoot "previews"
$downloadsRoot = Join-Path $projectRoot "downloads"
$zipPath = Join-Path $downloadsRoot "all-wallpapers.zip"
$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue

Add-Type -AssemblyName System.IO.Compression

if (-not $ffmpeg) {
  throw "FFmpeg is required. Install it and add ffmpeg to PATH, then run this again."
}

New-Item -ItemType Directory -Path $previewRoot -Force | Out-Null
$previewPrefix = $previewRoot.TrimEnd('\') + '\'
$validPreviewPaths = @{}
$wallpapers = Get-ChildItem -LiteralPath $wallpaperRoot -Recurse -File -Filter "*.webp" |
  Where-Object { -not $_.FullName.StartsWith($previewPrefix, [StringComparison]::OrdinalIgnoreCase) }

foreach ($wallpaper in $wallpapers) {
  $relativePath = $wallpaper.FullName.Substring($wallpaperRoot.TrimEnd('\').Length + 1)
  $validPreviewPaths[$relativePath.Replace('\', '/')] = $true
  $previewPath = Join-Path $previewRoot $relativePath
  $previewDirectory = Split-Path -Parent $previewPath
  New-Item -ItemType Directory -Path $previewDirectory -Force | Out-Null

  if ((Test-Path -LiteralPath $previewPath) -and (Get-Item -LiteralPath $previewPath).LastWriteTimeUtc -ge $wallpaper.LastWriteTimeUtc) {
    continue
  }

  & $ffmpeg.Source -hide_banner -loglevel error -y -i $wallpaper.FullName `
    -vf "scale=w='min(720,iw)':h='min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos" `
    -frames:v 1 -c:v libwebp -q:v 78 -compression_level 4 -map_metadata -1 $previewPath
  if ($LASTEXITCODE -ne 0) {
    throw "Could not create a preview for $($wallpaper.Name). The full image is unchanged."
  }
}

Get-ChildItem -LiteralPath $previewRoot -Recurse -File -Filter "*.webp" | ForEach-Object {
  $relativePreviewPath = $_.FullName.Substring($previewRoot.TrimEnd('\').Length + 1).Replace('\', '/')
  if (-not $validPreviewPaths.ContainsKey($relativePreviewPath)) {
    Remove-Item -LiteralPath $_.FullName -Force
  }
}
Get-ChildItem -LiteralPath $previewRoot -Directory -Recurse |
  Sort-Object { $_.FullName.Length } -Descending |
  Where-Object { @(Get-ChildItem -LiteralPath $_.FullName -Force).Count -eq 0 } |
  Remove-Item -Force

function New-UniqueWallpaperZip($files, $relativeRoot, $destination, $entryNameMap = @{}) {
  $temporaryZip = "$destination.rebuilding.zip"
  if (Test-Path -LiteralPath $temporaryZip) {
    Remove-Item -LiteralPath $temporaryZip -Force
  }
  $stream = [System.IO.File]::Open($temporaryZip, [System.IO.FileMode]::Create, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
  $archive = [System.IO.Compression.ZipArchive]::new($stream, [System.IO.Compression.ZipArchiveMode]::Create, $false)
  $seen = @{}
  try {
    foreach ($file in $files) {
      $hash = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
      if ($seen.ContainsKey($hash)) { continue }
      $seen[$hash] = $true
      $entryName = if ($entryNameMap.ContainsKey($file.Name)) {
        $entryNameMap[$file.Name]
      } else {
        $file.FullName.Substring($relativeRoot.TrimEnd('\').Length + 1).Replace('\', '/')
      }
      $entry = $archive.CreateEntry($entryName, [System.IO.Compression.CompressionLevel]::Optimal)
      $inputStream = [System.IO.File]::OpenRead($file.FullName)
      $entryStream = $entry.Open()
      try { $inputStream.CopyTo($entryStream) }
      finally { $entryStream.Dispose(); $inputStream.Dispose() }
    }
  }
  finally { $archive.Dispose(); $stream.Dispose() }
  Move-Item -LiteralPath $temporaryZip -Destination $destination -Force
}

$collections = @("cars", "desktop", "mobile", "patterns") |
  ForEach-Object { Join-Path $wallpaperRoot $_ } |
  Where-Object { (Test-Path -LiteralPath $_) -and @(Get-ChildItem -LiteralPath $_ -File -Filter "*.webp").Count -gt 0 }
if ($collections.Count -eq 0) {
  throw "No wallpaper collections were found in downloads\wallpapers."
}

$collectionZipRoot = Join-Path $downloadsRoot "collections"
New-Item -ItemType Directory -Path $collectionZipRoot -Force | Out-Null
$legacyIosZip = Join-Path $collectionZipRoot "ios-wallpapers.zip"
if (Test-Path -LiteralPath $legacyIosZip) {
  Remove-Item -LiteralPath $legacyIosZip -Force
}
$allWallpaperFiles = @()
$carFolder = Join-Path $wallpaperRoot "cars"
$characterFileNames = @("car-04.webp", "car-11.webp", "car-18.webp")
$characterFiles = @()
if (Test-Path -LiteralPath $carFolder) {
  $characterFiles = @(Get-ChildItem -LiteralPath $carFolder -File -Filter "*.webp" |
    Where-Object { $_.Name -in $characterFileNames })
}
$characterZipNames = @{
  "car-04.webp" = "Batman-wallpaper.webp"
  "car-11.webp" = "Iron-Man-wallpaper.webp"
  "car-18.webp" = "Spider-Man-emblem-wallpaper.webp"
}
foreach ($collectionPath in $collections) {
  $collectionName = Split-Path -Leaf $collectionPath
  $sourceFiles = @(Get-ChildItem -LiteralPath $collectionPath -Recurse -File -Filter "*.webp")
  $allWallpaperFiles += $sourceFiles
  $wallpaperFiles = $sourceFiles
  if ($collectionName -eq "cars") {
    $wallpaperFiles = @($sourceFiles | Where-Object {
      $_.Name -notin $characterFileNames -and $_.Name -ne "car-19.webp"
    })
  }
  New-UniqueWallpaperZip $wallpaperFiles $collectionPath (Join-Path $collectionZipRoot "$collectionName-wallpapers.zip")
}
if ($characterFiles.Count -gt 0) {
  New-UniqueWallpaperZip $characterFiles $carFolder (Join-Path $collectionZipRoot "characters-wallpapers.zip") $characterZipNames
}
New-UniqueWallpaperZip $allWallpaperFiles $wallpaperRoot $zipPath

$previewSize = (Get-ChildItem -LiteralPath $previewRoot -Recurse -File | Measure-Object Length -Sum).Sum
Write-Host "Created $($wallpapers.Count) fast previews ($([math]::Round($previewSize / 1MB, 2)) MB total)."
Write-Host "Updated the all-wallpapers ZIP and Cars, Characters, Desktop, Mobile, and Patterns collection ZIPs with full-quality files."
