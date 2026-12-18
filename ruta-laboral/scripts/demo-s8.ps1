param([ValidateSet('Configuracion','Unitarias','Firma')][string]$Paso='Configuracion')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot
$workspaceRoot = Split-Path $projectRoot
$previousJavaHome = $env:JAVA_HOME
Push-Location $projectRoot
try {
    if ($Paso -eq 'Configuracion') {
        npm.cmd run verify:distribution
        if ($LASTEXITCODE -ne 0) { throw 'Falló la verificación de configuración.' }
    } elseif ($Paso -eq 'Unitarias') {
        npm.cmd run test:unit
        if ($LASTEXITCODE -ne 0) { throw 'Fallaron las pruebas unitarias.' }
    } else {
        $javaDir = Get-ChildItem (Join-Path $workspaceRoot '.tools/java') -Directory | Select-Object -First 1
        $env:JAVA_HOME = $javaDir.FullName
        $buildTools = Get-ChildItem (Join-Path $workspaceRoot '.tools/android-sdk/build-tools') -Directory | Sort-Object Name -Descending | Select-Object -First 1
        $releaseDir = Join-Path $workspaceRoot 'entregables/evaluacion3/android'
        Write-Output '1. Certificado público generado con Keytool'
        & (Join-Path $javaDir.FullName 'bin/keytool.exe') -printcert -file 'evidence/evaluacion3/certificado-release.pem'
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo leer el certificado público.' }
        Write-Output '2. apksigner verify --verbose --print-certs'
        & (Join-Path $buildTools.FullName 'apksigner.bat') verify --verbose --print-certs (Join-Path $releaseDir 'RutaLaboral-2.0.0-signed.apk')
        if ($LASTEXITCODE -ne 0) { throw 'No se verificó la firma APK.' }
        Write-Output '3. jarsigner -verify'
        & (Join-Path $javaDir.FullName 'bin/jarsigner.exe') -verify (Join-Path $releaseDir 'RutaLaboral-2.0.0-signed.aab')
        if ($LASTEXITCODE -ne 0) { throw 'No se verificó la firma AAB.' }
    }
} finally {
    if ($previousJavaHome) { $env:JAVA_HOME = $previousJavaHome }
    else { Remove-Item Env:JAVA_HOME -ErrorAction SilentlyContinue }
    Pop-Location
}
