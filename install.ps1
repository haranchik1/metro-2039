# Metro 2039 + WinterNight for Spicetify. Windows PowerShell 5.1 / PowerShell 7.
# Installs only the extension. No administrator rights or policy changes required.
[CmdletBinding()]
param([switch]$Online)

$ErrorActionPreference = 'Stop'
$name = 'metro-2039.js'
$expected = '89695F22C50D4D67417B2BE684FF9BD700A668E6ED60FC32BB90BDD97B84D66D'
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
    foreach ($line in (Get-Content -LiteralPath $ini -Encoding UTF8)) {
        if ($line -match '^\s*extensions\s*=\s*(.*)$') {
            return (($Matches[1].Trim() -split '\s*\|\s*') -contains $name)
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
    if ((Get-Content -LiteralPath $ini -Encoding UTF8) -match '^\s*extensions\s*=.*\bwinter-cat\.js\b') {
        Write-Warning 'Standalone winter-cat.js is also enabled. Disable it to let Metro manage all winter effects.'
    }
    Write-Host 'Applying Spicetify. Spotify may restart.'
    & $exe apply
    if ($LASTEXITCODE -ne 0) { throw 'spicetify apply failed.' }
    Write-Host 'Metro 2039 + WinterNight installed. Settings: Alt+Shift+M.'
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
    if ($registrationAttempted -or $replaced) {
        Write-Warning 'After fixing the problem, run spicetify apply to refresh Spotify.'
    }
    throw $problem
} finally {
    if (Test-Path -LiteralPath $staged) { Remove-Item -LiteralPath $staged -Force }
}
