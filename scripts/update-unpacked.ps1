param([Parameter(Mandatory)][ValidatePattern('^\d+\.\d+\.\d+(?:\.\d+)?$')][string]$Version)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$release = Join-Path $root 'release'
$qa = Join-Path $root '.qa'
$target = Join-Path $root 'dist'
$zip = Join-Path $release "WinUIonWebExtension-$Version.zip"
$run = [Guid]::NewGuid().ToString('N')
$stage = Join-Path $qa "reload-stage-$run"
$backup = Join-Path $qa "reload-backup-$run"

function Assert-LocalDirectory([string]$Path) {
    $item = Get-Item -LiteralPath $Path -Force
    if (!$item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
        !$item.FullName.StartsWith($root + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Not an owned directory beneath the extension checkout: $Path"
    }
}

Assert-LocalDirectory $release
if (!(Test-Path -LiteralPath $qa)) { New-Item -ItemType Directory -Path $qa | Out-Null }
Assert-LocalDirectory $qa
if (Test-Path -LiteralPath $target) {
    Assert-LocalDirectory $target
    $existing = Get-Content -LiteralPath (Join-Path $target 'manifest.json') -Raw | ConvertFrom-Json
    if ($existing.manifest_version -ne 3 -or $existing.action.default_popup -ne 'popup.html' -or
        $existing.action.default_title -ne 'WinUI on Web') { throw 'The reload folder belongs to a different extension.' }
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead($zip)
try {
    $seen = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    foreach ($entry in $archive.Entries) {
        $name = $entry.FullName.Replace('\', '/')
        if ($name -notmatch '^(?:manifest\.json|extension\.js|popup\.html|demo\.(?:css|html|js)|THIRD_PARTY_NOTICES\.txt|icons/icon-\d+\.png|_locales/[a-zA-Z_]+/messages\.json)$' -or
            !$seen.Add($name)) { throw "Unexpected ZIP entry: $name" }
    }
    foreach ($required in @('manifest.json','extension.js','popup.html','_locales/zh_CN/messages.json','_locales/en/messages.json')) {
        if (!$seen.Contains($required)) { throw "ZIP is missing $required" }
    }
} finally { $archive.Dispose() }

[IO.Compression.ZipFile]::ExtractToDirectory($zip, $stage)
Assert-LocalDirectory $stage
$manifest = Get-Content -LiteralPath (Join-Path $stage 'manifest.json') -Raw | ConvertFrom-Json
if ($manifest.version -ne $Version -or $manifest.action.default_title -ne 'WinUI on Web') { throw 'ZIP manifest mismatch.' }

$hadTarget = Test-Path -LiteralPath $target
if ($hadTarget) { Move-Item -LiteralPath $target -Destination $backup }
try {
    Move-Item -LiteralPath $stage -Destination $target
} catch {
    if ($hadTarget -and !(Test-Path -LiteralPath $target)) { Move-Item -LiteralPath $backup -Destination $target }
    throw
}
[pscustomobject]@{ Version = $manifest.version; ReloadDirectory = $target }
