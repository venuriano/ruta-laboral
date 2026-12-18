param([string]$VideoPath = '', [string]$PresentationPath = '', [string]$OutputDirectory = '')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot
$workspaceRoot = Split-Path $projectRoot
if (!$OutputDirectory) { $OutputDirectory = Join-Path $workspaceRoot 'entregables/examen-final' }
$OutputDirectory = [System.IO.Path]::GetFullPath($OutputDirectory)
if (!$PresentationPath) { $PresentationPath = Join-Path $OutputDirectory 'presentacion/Presentacion_Ruta_Laboral_S9.pptx' }
if (!(Test-Path -LiteralPath $PresentationPath -PathType Leaf)) { throw 'Falta el PPT de la entrega.' }
$version = (Get-Content -LiteralPath (Join-Path $projectRoot 'package.json') -Raw | ConvertFrom-Json).version
$android = Join-Path $OutputDirectory 'android'
foreach ($extension in @('apk','aab')) {
    if (!(Test-Path -LiteralPath (Join-Path $android "RutaLaboral-$version-signed.$extension"))) { throw "Falta el archivo Android firmado .$extension" }
}
if ($VideoPath) {
    $VideoPath = (Resolve-Path -LiteralPath $VideoPath).Path
    if ([System.IO.Path]::GetExtension($VideoPath) -ne '.mp4') { throw 'El video debe ser MP4. Comprueba que dure como máximo 10 minutos.' }
}
$sourceDirectory = Join-Path $OutputDirectory 'codigo'
& (Join-Path $PSScriptRoot 'package.ps1') -OutputDirectory $sourceDirectory -Stage S9
$name = if ($VideoPath) { 'EFT_Vicente_Sanhueza_Mella_S9.zip' } else { 'EFT_Vicente_Sanhueza_Mella_S9_preparacion.zip' }
$zipPath = Join-Path $OutputDirectory $name
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$stream = [System.IO.File]::Open($zipPath, [System.IO.FileMode]::Create)
$zip = New-Object System.IO.Compression.ZipArchive($stream, [System.IO.Compression.ZipArchiveMode]::Create)
function Add-DeliveryFile([string]$Source, [string]$EntryName) {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $Source, $EntryName, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
}
try {
    $sourceZip = [System.IO.Compression.ZipFile]::OpenRead((Join-Path $sourceDirectory 'desarrollo_ruta_laboral_S9.zip'))
    try {
        foreach ($entry in $sourceZip.Entries) {
            $newEntry = $zip.CreateEntry($entry.FullName, [System.IO.Compression.CompressionLevel]::Optimal)
            $reader = $entry.Open(); $writer = $newEntry.Open()
            try { $reader.CopyTo($writer) } finally { $reader.Dispose(); $writer.Dispose() }
        }
    } finally { $sourceZip.Dispose() }
    Add-DeliveryFile $PresentationPath 'presentacion/Presentacion_Ruta_Laboral_S9.pptx'
    Get-ChildItem -LiteralPath $android -File | ForEach-Object { Add-DeliveryFile $_.FullName ('android/' + $_.Name) }
    Add-DeliveryFile (Join-Path $projectRoot 'docs/GUIA_ENTREGA_FINAL_S9.md') 'LEER_PRIMERO.md'
    if ($VideoPath) { Add-DeliveryFile $VideoPath 'video/Presentacion_Vicente_Sanhueza_Mella.mp4' }
    else {
        $note = $zip.CreateEntry('PENDIENTE_VIDEO_Y_PRUEBA_ANDROID.txt')
        $writer = New-Object System.IO.StreamWriter($note.Open())
        try { $writer.WriteLine('Paquete de preparación. Falta comprobar el APK en el teléfono y grabar el video de hasta 10 minutos. No subir como entrega completa. Para añadir el video: npm run package:final -- -VideoPath C:\ruta\video.mp4. Revisar además la carga Kaltura indicada en AVA.') } finally { $writer.Dispose() }
    }
} finally { $zip.Dispose(); $stream.Dispose() }
$hashReader = [System.IO.File]::OpenRead($zipPath)
$hasher = [System.Security.Cryptography.SHA256]::Create()
try { $hash = ([BitConverter]::ToString($hasher.ComputeHash($hashReader))).Replace('-','').ToLower() }
finally { $hashReader.Dispose(); $hasher.Dispose() }
[System.IO.File]::WriteAllText(($zipPath + '.sha256'), ($hash + '  ' + $name + [Environment]::NewLine))
Write-Host "Paquete creado: $zipPath"
