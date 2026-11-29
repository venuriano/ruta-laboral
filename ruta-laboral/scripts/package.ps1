param([string]$OutputDirectory = '')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot
if (!$OutputDirectory) { $OutputDirectory = Join-Path (Split-Path $projectRoot) 'entregables' }
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$archivePath = Join-Path $OutputDirectory 'desarrollo_ruta_laboral_S6.zip'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
Push-Location $projectRoot
try {
    # Git filtra node_modules, builds, caches, .git y propiedades locales.
    $files = @(git -c core.quotepath=false ls-files --cached --others --exclude-standard -- .)
    if (!$files.Count) { throw 'No se encontraron archivos del proyecto para empaquetar.' }
    $stream = [System.IO.File]::Open($archivePath, [System.IO.FileMode]::Create)
    $zip = New-Object System.IO.Compression.ZipArchive($stream, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($file in $files) {
            if ($file -match '(^|/)(node_modules|e2e|www|test-results|playwright-report|build|\.gradle)(/|$)') { continue }
            $source = Join-Path $projectRoot $file
            if (Test-Path -LiteralPath $source -PathType Leaf) {
                [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $source, ('proyecto/' + $file.Replace('\','/')), [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
            }
        }
    } finally { $zip.Dispose(); $stream.Dispose() }
    $apk = Join-Path $projectRoot 'android/app/build/outputs/apk/debug/app-debug.apk'
    if (Test-Path -LiteralPath $apk) { Copy-Item -LiteralPath $apk -Destination (Join-Path $OutputDirectory 'RutaLaboral-debug.apk') -Force }
    Get-ChildItem -LiteralPath $OutputDirectory | Select-Object Name, Length
} finally { Pop-Location }
