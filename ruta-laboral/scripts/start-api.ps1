param([int]$Port = 3001)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot
Write-Host 'Mantén esta ventana abierta. Conecta el teléfono y el PC a la misma red Wi-Fi.'
Write-Host 'En Ajustes de la app, usa una de estas direcciones del PC:'
Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notmatch '^(127\.|169\.254\.)' } |
    ForEach-Object { Write-Host ("  http://{0}:{1}" -f $_.IPAddress, $Port) }
Write-Host 'En Android, localhost apunta al teléfono. Si Windows pregunta por acceso, permite solamente tu red privada de confianza.'
Push-Location $projectRoot
try {
    & node node_modules/json-server/lib/bin.js api/db.json --host 0.0.0.0 --port $Port
    if ($LASTEXITCODE -ne 0) { throw 'La API terminó con un error.' }
} finally { Pop-Location }
