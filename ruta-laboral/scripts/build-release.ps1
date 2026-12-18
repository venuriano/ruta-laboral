param([switch]$SkipWeb, [switch]$SkipBuild, [switch]$Offline, [string]$OutputDirectory = '')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot
$workspaceRoot = Split-Path $projectRoot
$localTools = Join-Path $workspaceRoot '.tools'
$output = if ($OutputDirectory) { [System.IO.Path]::GetFullPath($OutputDirectory) } else { Join-Path $workspaceRoot 'entregables/examen-final/android' }
$version = (Get-Content -LiteralPath (Join-Path $projectRoot 'package.json') -Raw | ConvertFrom-Json).version
$proof = Join-Path $projectRoot 'evidence/examen-final'
$privateDir = Join-Path $projectRoot '.signing'
New-Item -ItemType Directory -Force -Path $output,$proof,$privateDir | Out-Null
$localJava = Get-ChildItem (Join-Path $localTools 'java') -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
if ($localJava) { $env:JAVA_HOME = $localJava.FullName }
$localSdk = Join-Path $localTools 'android-sdk'
if (Test-Path -LiteralPath $localSdk) { $env:ANDROID_HOME = $localSdk }
if (!$env:JAVA_HOME -or !$env:ANDROID_HOME) { throw 'Se necesitan JDK 21 y SDK Android 36.' }
$env:GRADLE_USER_HOME = Join-Path $workspaceRoot '.gradle-cache'
$env:ANDROID_USER_HOME = Join-Path $localTools 'android-user'
$env:JAVA_TOOL_OPTIONS = '-Duser.home="' + (Join-Path $localTools 'java-home') + '"'
$sdkPath = $env:ANDROID_HOME.Replace('\','/')
$escapedSdk = -join ($sdkPath.ToCharArray() | ForEach-Object { if ([int]$_ -gt 127) { '\u{0:x4}' -f [int]$_ } else { [string]$_ } })
Set-Content -LiteralPath (Join-Path $projectRoot 'android/local.properties') -Value "sdk.dir=$escapedSdk" -Encoding ascii
function Invoke-Checked([string]$Executable, [string[]]$Arguments) {
    & $Executable @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Falló $Executable (código $LASTEXITCODE)." }
}
Push-Location $projectRoot
try {
    Invoke-Checked 'node' @('scripts/verify-distribution.mjs')
    if (!$SkipWeb -and !$SkipBuild) { Invoke-Checked 'npm.cmd' @('run','build') }
    if (!$SkipBuild) {
      Invoke-Checked 'npx.cmd' @('cap','sync','android')
      Push-Location android
      try {
        $gradle = Join-Path $localTools 'gradle/gradle-8.14.3/bin/gradle.bat'
        if (!(Test-Path -LiteralPath $gradle)) { $gradle = Join-Path (Get-Location) 'gradlew.bat' }
        $buildArgs = @(':app:assembleRelease',':app:bundleRelease','--no-daemon','-Pandroid.overridePathCheck=true')
        if ($Offline) { $buildArgs += '--offline' }
        $init = Join-Path $localTools 'local-maven.init.gradle'
        if (Test-Path -LiteralPath $init) { $buildArgs += @('--init-script',$init) }
        Invoke-Checked $gradle $buildArgs
      } finally { Pop-Location }
    }
    $unsignedApk = Join-Path $output "RutaLaboral-$version-unsigned.apk"
    $unsignedAab = Join-Path $output "RutaLaboral-$version-unsigned.aab"
    Copy-Item -LiteralPath 'android/app/build/outputs/apk/release/app-release-unsigned.apk' -Destination $unsignedApk -Force
    Copy-Item -LiteralPath 'android/app/build/outputs/bundle/release/app-release.aab' -Destination $unsignedAab -Force
    $keytool = Join-Path $env:JAVA_HOME 'bin/keytool.exe'
    $jarsigner = Join-Path $env:JAVA_HOME 'bin/jarsigner.exe'
    $keystore = Join-Path $privateDir 'ruta-laboral-release.p12'
    $credentials = Join-Path $privateDir 'credentials.json'
    if (!(Test-Path -LiteralPath $credentials)) {
        if (Test-Path -LiteralPath $keystore) { throw 'Ya existe una clave sin credenciales: no se reemplazará.' }
        $bytes = New-Object byte[] 32
        $random = [System.Security.Cryptography.RandomNumberGenerator]::Create()
        try { $random.GetBytes($bytes) } finally { $random.Dispose() }
        @{alias='ruta-laboral'; password=[Convert]::ToBase64String($bytes)} | ConvertTo-Json | Set-Content -LiteralPath $credentials -Encoding utf8
    }
    $secret = Get-Content -LiteralPath $credentials -Raw | ConvertFrom-Json
    $env:RUTA_LABORAL_STOREPASS = $secret.password
    try {
        if (!(Test-Path -LiteralPath $keystore)) {
            Invoke-Checked $keytool @('-genkeypair','-v','-keystore',$keystore,'-storetype','PKCS12','-alias',$secret.alias,'-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=Vicente Sanhueza Mella, OU=Proyecto academico, O=Ruta Laboral, C=CL','-storepass:env','RUTA_LABORAL_STOREPASS','-keypass:env','RUTA_LABORAL_STOREPASS')
        }
        $buildTools = Get-ChildItem -LiteralPath (Join-Path $env:ANDROID_HOME 'build-tools') -Directory | Sort-Object Name -Descending | Select-Object -First 1
        $apksigner = Join-Path $buildTools.FullName 'apksigner.bat'
        $zipalign = Join-Path $buildTools.FullName 'zipalign.exe'
        $aligned = Join-Path $privateDir 'release-aligned.apk'
        $signedApk = Join-Path $output "RutaLaboral-$version-signed.apk"
        Invoke-Checked $zipalign @('-f','-p','4',$unsignedApk,$aligned)
        Invoke-Checked $apksigner @('sign','--ks',$keystore,'--ks-key-alias',$secret.alias,'--ks-pass','env:RUTA_LABORAL_STOREPASS','--key-pass','env:RUTA_LABORAL_STOREPASS','--out',$signedApk,$aligned)
        Invoke-Checked $apksigner @('verify','--verbose','--print-certs',$signedApk)
        Invoke-Checked $zipalign @('-c','-p','4',$signedApk)
        $signedAab = Join-Path $output "RutaLaboral-$version-signed.aab"
        Copy-Item -LiteralPath $unsignedAab -Destination $signedAab -Force
        Invoke-Checked $jarsigner @('-keystore',$keystore,'-storepass:env','RUTA_LABORAL_STOREPASS','-sigalg','SHA256withRSA','-digestalg','SHA-256',$signedAab,$secret.alias)
        Invoke-Checked $jarsigner @('-verify',$signedAab)
        $cert = Join-Path $proof 'certificado-release.pem'
        Invoke-Checked $keytool @('-exportcert','-rfc','-keystore',$keystore,'-storepass:env','RUTA_LABORAL_STOREPASS','-alias',$secret.alias,'-file',$cert)
        $aapt = Join-Path $buildTools.FullName 'aapt.exe'
        # aapt de Windows no acepta bien rutas de entrada con acentos.
        Push-Location $output
        try { Invoke-Checked $aapt @('dump','badging',"RutaLaboral-$version-signed.apk") }
        finally { Pop-Location }
        $bundletool = Join-Path $localTools 'bundletool-all-1.18.1.jar'
        if (!(Test-Path -LiteralPath $bundletool)) {
            New-Item -ItemType Directory -Path $localTools -Force | Out-Null
            Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/google/bundletool/releases/download/1.18.1/bundletool-all-1.18.1.jar' -OutFile $bundletool
        }
        Invoke-Checked (Join-Path $env:JAVA_HOME 'bin/java.exe') @('-jar',$bundletool,'validate',"--bundle=$signedAab")
        Get-ChildItem -LiteralPath $output -File | Where-Object { $_.Name -ne 'SHA256SUMS.txt' } | ForEach-Object {
            $hash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLower()
            "$hash  $($_.Name)"
        } | Set-Content -LiteralPath (Join-Path $output 'SHA256SUMS.txt') -Encoding ascii
        Write-Output 'RELEASE CORRECTO: APK y AAB sin firmar y firmados. La clave privada y sus credenciales permanecen en .signing, excluidas de Git y de la entrega.'
    } finally { Remove-Item Env:RUTA_LABORAL_STOREPASS -ErrorAction SilentlyContinue }
} finally { Pop-Location }
