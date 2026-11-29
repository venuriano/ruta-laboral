$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot
$workspaceRoot = Split-Path $projectRoot
$localTools = Join-Path $workspaceRoot '.tools'
$localJava = Get-ChildItem (Join-Path $localTools 'java') -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
if ($localJava) { $env:JAVA_HOME = $localJava.FullName }
$localSdk = Join-Path $localTools 'android-sdk'
if (Test-Path -LiteralPath $localSdk) { $env:ANDROID_HOME = $localSdk }
if (!$env:JAVA_HOME -or !$env:ANDROID_HOME) { throw 'Se necesitan JAVA_HOME (JDK 21) y ANDROID_HOME (SDK Android 36).' }
$env:GRADLE_USER_HOME = Join-Path $workspaceRoot '.gradle-cache'
$env:ANDROID_USER_HOME = Join-Path $localTools 'android-user'
$env:JAVA_TOOL_OPTIONS = '-Duser.home="' + (Join-Path $localTools 'java-home') + '"'
$sdkPath = $env:ANDROID_HOME.Replace('\','/')
$escapedSdk = -join ($sdkPath.ToCharArray() | ForEach-Object { if ([int]$_ -gt 127) { '\u{0:x4}' -f [int]$_ } else { [string]$_ } })
Set-Content -LiteralPath (Join-Path $projectRoot 'android/local.properties') -Value "sdk.dir=$escapedSdk" -Encoding ascii
Push-Location $projectRoot
try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación web.' }
    npx cap sync android
    if ($LASTEXITCODE -ne 0) { throw 'Falló la sincronización Capacitor.' }
    Push-Location android
    try {
        $localGradle = Join-Path $localTools 'gradle/gradle-8.14.3/bin/gradle.bat'
        $gradleArgs = @(':app:assembleDebug', '--no-daemon', '-Pandroid.overridePathCheck=true')
        $localInit = Join-Path $localTools 'local-maven.init.gradle'
        if (Test-Path -LiteralPath $localInit) { $gradleArgs += @('--init-script', $localInit) }
        if (Test-Path -LiteralPath $localGradle) { & $localGradle @gradleArgs }
        else { .\gradlew.bat @gradleArgs }
        if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación Android.' }
    } finally { Pop-Location }
} finally { Pop-Location }
