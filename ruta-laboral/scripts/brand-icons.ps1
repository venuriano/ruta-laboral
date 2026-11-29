$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path $PSScriptRoot
function Write-RouteIcon([string]$path, [int]$size, [bool]$foreground = $false) {
    $bitmap = New-Object System.Drawing.Bitmap($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml($(if ($foreground) { '#00165a49' } else { '#165a49' })))
    $pen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#c7e99b'), ($size * 0.075))
    $pen.StartCap = $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $graphics.DrawLine($pen, [single]($size*.32), [single]($size*.68), [single]($size*.68), [single]($size*.32))
    $graphics.DrawLine($pen, [single]($size*.39), [single]($size*.32), [single]($size*.68), [single]($size*.32))
    $graphics.DrawLine($pen, [single]($size*.68), [single]($size*.32), [single]($size*.68), [single]($size*.61))
    $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    $pen.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
}
$densities = @{mdpi=48; hdpi=72; xhdpi=96; xxhdpi=144; xxxhdpi=192}
foreach ($density in $densities.Keys) {
    $directory = Join-Path $projectRoot "android/app/src/main/res/mipmap-$density"
    Write-RouteIcon (Join-Path $directory 'ic_launcher.png') $densities[$density]
    Write-RouteIcon (Join-Path $directory 'ic_launcher_round.png') $densities[$density]
    Write-RouteIcon (Join-Path $directory 'ic_launcher_foreground.png') ([int]($densities[$density]*2.25)) $true
}
Write-RouteIcon (Join-Path $projectRoot 'src/assets/icon/favicon.png') 192
Write-RouteIcon (Join-Path $projectRoot 'src/assets/icon/app-icon.png') 512
