param([string]$OutputDirectory = '', [ValidateSet('S8','S9')][string]$Stage = 'S9')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot
if (!$OutputDirectory) { $OutputDirectory = Join-Path (Split-Path $projectRoot) 'entregables' }
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$archivePath = Join-Path $OutputDirectory "desarrollo_ruta_laboral_$Stage.zip"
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
            if ($file -match '(^|/)(node_modules|e2e|www|test-results|playwright-report|build|\.gradle|\.signing)(/|$)' -or $file -match '\.(p12|jks|keystore)$') { continue }
            $source = Join-Path $projectRoot $file
            if (Test-Path -LiteralPath $source -PathType Leaf) {
                if ($file.Replace('\','/') -eq 'angular.json') {
                    # La preferencia local de telemetría no forma parte de la entrega.
                    $configuration = Get-Content -LiteralPath $source -Raw | ConvertFrom-Json
                    $configuration.cli | Add-Member -NotePropertyName analytics -NotePropertyValue $false -Force
                    $entry = $zip.CreateEntry('proyecto/angular.json')
                    $writer = New-Object System.IO.StreamWriter($entry.Open())
                    try { $writer.Write(($configuration | ConvertTo-Json -Depth 50)) } finally { $writer.Dispose() }
                    continue
                }
                [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $source, ('proyecto/' + $file.Replace('\','/')), [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
            }
        }
        # La pauta excluye la carpeta e2e del ZIP. Se conserva el código como
        # referencia de texto para que test:e2e lo restaure al ejecutarse.
        $e2eSpec = Join-Path $projectRoot 'e2e/src/app.e2e-spec.ts'
        if (Test-Path -LiteralPath $e2eSpec) {
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $e2eSpec, "proyecto/docs/PRUEBAS_E2E_$Stage.txt", [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
        }
    } finally { $zip.Dispose(); $stream.Dispose() }
    Get-ChildItem -LiteralPath $OutputDirectory | Select-Object Name, Length
} finally { Pop-Location }
