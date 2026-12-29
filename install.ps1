# Metro 2039 + WinterNight for Spicetify. Windows PowerShell 5.1 / PowerShell 7.
# Installs only the extension. No administrator rights or policy changes required.
[CmdletBinding()]
param([switch]$Online)

$ErrorActionPreference = 'Stop'
$name = 'metro-2039.js'
$expected = 'B4E4A91EC6F3751F13C6D9DB906839D4CC169A5B6C983D15929F7C3134A3E226'
$url = 'https://raw.githubusercontent.com/haranchik1/metro-2039/main/metro-2039.js'
$cli = Get-Command spicetify -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $cli) { throw 'Set up Spicetify first. See https://spicetify.app/docs/getting-started/' }
$exe = $cli.Source

# Respect a nonstandard Spicetify config path. Do not edit config-xpui.ini directly.
$paths = @(& $exe -c)
if ($LASTEXITCODE -ne 0) { throw 'spicetify -c failed.' }
$ini = $paths | ForEach-Object { $_.Trim().Trim('"') } |
    Where-Object { $_ -match 'config-xpui\.ini$' -and (Test-Path -LiteralPath $_ -PathType Leaf) } |
    Select-Object -Last 1
if (-not $ini) { throw 'No Spicetify configuration found. Run spicetify -c to check your setup.' }

function Test-MetroEnabled {
    param([string]$Extension = $name)
    foreach ($line in (Get-Content -LiteralPath $ini -Encoding UTF8)) {
        if ($line -match '^\s*extensions\s*=\s*(.*)$') {
            return (($Matches[1].Trim() -split '\s*\|\s*') -contains $Extension)
        }
    }
    return $false
}
$extDir = Join-Path (Split-Path -Parent $ini) 'Extensions'
[void][IO.Directory]::CreateDirectory($extDir)
$destination = Join-Path $extDir $name
$staged = Join-Path $extDir ('.metro-2039-' + [guid]::NewGuid().ToString('N') + '.tmp')
$backup = $null
$wasEnabled = Test-MetroEnabled
$replaced = $false
$registrationAttempted = $false
$legacy = 'winter-cat.js'
$legacyFile = Join-Path $extDir $legacy
$originalWinterCat = 'D21C0C7B36628D69F180404E3DC17CF2C32C4E36235A685676A491CBFBAF37C7'
$restoreLegacy = $false
try {
    if ($Online -or -not $PSScriptRoot) {
        Write-Host 'Downloading Metro 2039 + WinterNight ...'
        Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $staged -TimeoutSec 120
    } else {
        $local = Join-Path $PSScriptRoot 'metro-2039.js'
        Copy-Item -LiteralPath $local -Destination $staged
    }
    if ((Get-FileHash -LiteralPath $staged -Algorithm SHA256).Hash -ne $expected) {
        throw 'Extension checksum mismatch. Installation canceled. Use the command for the current version.'
    }
    # Only install a complete extension. Its original filename preserves existing registrations.
    $bundle = [IO.File]::ReadAllText($staged)
    foreach ($part in @('function createWinter(', '--winter-landscape:', 'winter-cat.preferences.3', 'function introSync(', 'function visitorStage(', 'function syncRotation(')) {
        if (-not $bundle.Contains($part)) { throw "Incomplete WinterNight + Metro 2039 bundle. Missing $part" }
    }
    $bundle = $null
    Write-Host 'Verified WinterNight 3.1 - forest, cat, lights and snow.'
    Write-Host 'Verified Metro 2039 - scheduled transition, intro audio and four locations.'
    $exists = Test-Path -LiteralPath $destination -PathType Leaf
    if ($exists -and (Get-FileHash -LiteralPath $destination -Algorithm SHA256).Hash -eq $expected) {
        Write-Host 'The extension file is up to date.'
    } elseif ($exists) {
        $backup = $destination + '.' + [guid]::NewGuid().ToString('N') + '.bak'
        [IO.File]::Replace($staged, $destination, $backup)
        $replaced = $true
    } else {
        [IO.File]::Move($staged, $destination)
        $replaced = $true
    }
    if (-not $wasEnabled) {
        $registrationAttempted = $true
        & $exe config extensions $name
        if ($LASTEXITCODE -ne 0 -or -not (Test-MetroEnabled)) { throw 'Could not enable the extension.' }
    }
    if (Test-MetroEnabled $legacy) {
        if ((Test-Path -LiteralPath $legacyFile -PathType Leaf) -and
            ((Get-FileHash -LiteralPath $legacyFile -Algorithm SHA256).Hash -eq $originalWinterCat)) {
            $restoreLegacy = $true
            & $exe config extensions ($legacy + '-')
            if ($LASTEXITCODE -ne 0 -or (Test-MetroEnabled $legacy)) { throw 'Could not stop the standalone Winter Cat 3.1.' }
            Write-Host 'Using the bundled Winter Cat 3.1. Standalone file and preferences kept.'
        } else {
            Write-Warning 'Custom winter-cat.js left enabled. Check for duplicate effects.'
        }
    }
    Write-Host 'Applying Spicetify. Spotify may restart.'
    & $exe apply
    if ($LASTEXITCODE -ne 0) { throw 'spicetify apply failed.' }
    Write-Host 'WinterNight 3.1 + Metro 2039 installed. Both themes: Alt+Shift+M. Winter effects: Alt+Shift+O.'
    if ($backup) { Write-Host "Previous version saved at $backup" }
} catch {
    $problem = $_
    if ($replaced) {
        if ($backup) { [IO.File]::Copy($backup, $destination, $true) }
        else { Remove-Item -LiteralPath $destination -Force }
    }
    if ($registrationAttempted -and (Test-MetroEnabled)) {
        & $exe config extensions ($name + '-')
        if ($LASTEXITCODE -ne 0) { Write-Warning 'Check Spicetify extension settings.' }
    }
    if ($restoreLegacy -and -not (Test-MetroEnabled $legacy)) {
        & $exe config extensions $legacy
        if ($LASTEXITCODE -ne 0) { Write-Warning 'Check the original winter-cat.js registration.' }
    }
    if ($registrationAttempted -or $replaced -or $restoreLegacy) {
        Write-Warning 'After fixing the problem, run spicetify apply to refresh Spotify.'
    }
    throw $problem
} finally {
    if (Test-Path -LiteralPath $staged) { Remove-Item -LiteralPath $staged -Force }
}
