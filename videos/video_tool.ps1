param(
    [Parameter(Mandatory=$true)][ValidateSet("new","clean")][string]$Action,
    [Parameter(Mandatory=$true)][string]$Slug,
    [switch]$WhatIf
)
$ErrorActionPreference = "Stop"
$base = Join-Path $PSScriptRoot $Slug

if ($Action -eq "new") {
    $dirs = @(
        $base,
        (Join-Path $base "notes"),
        (Join-Path $base "scripts"),
        (Join-Path $base "scripts\_tmp\raw_capture"),
        (Join-Path $base "scripts\_tmp\audio"),
        (Join-Path $base "scripts\_tmp\frames"),
        (Join-Path $base "scripts\_tmp\preview"),
        (Join-Path $base "video")
    )
    foreach ($d in $dirs) { New-Item -ItemType Directory -Force -Path $d | Out-Null }
    $dl = Join-Path $base "DRIVE-LINK.md"
    if (-not (Test-Path $dl)) {
        Set-Content -Path $dl -Value "# Google Drive Upload`n`n- Status: Pending`n- Video File: ``video/```n- Drive URL: <paste after gdrive mutate upload>`n" -Encoding UTF8
    }
    Write-Output "Scaffolded universal video project at $base"
    exit 0
}

if ($Action -eq "clean") {
    if (-not (Test-Path $base)) { throw "Video folder not found: $base" }
    $targets = @(
        (Join-Path $base "scripts\_tmp"),
        (Join-Path $base "scripts\build"),
        (Join-Path $base "build"),
        (Join-Path $base "raw_capture"),
        (Join-Path $base "video\build"),
        (Join-Path $base "video-liam\build")
    )
    foreach ($t in $targets) {
        if (Test-Path $t) {
            if ($WhatIf) {
                Write-Output "[WhatIf] Would remove $t"
            } else {
                Remove-Item -Recurse -Force $t
                Write-Output "Removed $t"
            }
        }
    }
    $strays = Get-ChildItem -Path $base -Recurse -File -Include "*.wav","tts_*.mp3" -ErrorAction SilentlyContinue
    foreach ($f in $strays) {
        if ($WhatIf) {
            Write-Output "[WhatIf] Would remove $($f.FullName)"
        } else {
            Remove-Item -Force $f.FullName
            Write-Output "Removed $($f.FullName)"
        }
    }
    Write-Output "Cleanup complete for $Slug (kept scripts source, notes/, cheatsheet.md, captions, DRIVE-LINK.md, and video/)."
}
