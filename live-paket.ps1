# Live-Paket für black-magic-detailer.de (ALL-INKL) aus dem Git-Stand bauen.
# Nimmt NUR versionierte Dateien (keine alten Testseiten), stellt Canonical/OG/Sitemap/JSON-LD auf die echte Domain
# und hebt noindex auf Startseite, Impressum und Datenschutz auf. Das Repo selbst bleibt Vorschau (noindex).
# Aufruf: powershell -NoProfile -ExecutionPolicy Bypass -File live-paket.ps1
param(
  [string]$Ziel = (Join-Path $PSScriptRoot '..\_live-upload\black-magic-detailer.de'),
  [string]$Domain = 'https://black-magic-detailer.de/'
)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$vorschau = 'https://sidetwo.github.io/black-magic-neu/'

$offen = git status --porcelain
if ($offen) { Write-Warning "Nicht committete Änderungen – sie kommen NICHT ins Paket:`n$($offen -join "`n")" }

# Nur ein früher erzeugtes Paket wird ersetzt (Markerdatei), nie ein fremder Ordner
if (Test-Path $Ziel) {
  if (-not (Test-Path (Join-Path $Ziel '.live-paket'))) { throw "Zielordner $Ziel existiert und ist kein Live-Paket. Abbruch." }
  Remove-Item $Ziel -Recurse -Force
}
New-Item -ItemType Directory -Force $Ziel | Out-Null

$ohne = @('README.md', '.gitignore', 'live-paket.ps1')
$dateien = git -c core.quotepath=off ls-files | Where-Object { $ohne -notcontains $_ }
foreach ($d in $dateien) {
  $nach = Join-Path $Ziel $d
  New-Item -ItemType Directory -Force (Split-Path $nach) | Out-Null
  Copy-Item -LiteralPath $d -Destination $nach
}

$utf8 = New-Object System.Text.UTF8Encoding($false)
foreach ($d in @('index.html', 'impressum.html', 'datenschutz.html', 'sitemap.xml')) {
  $p = Join-Path $Ziel $d
  $t = [IO.File]::ReadAllText($p, $utf8)
  $t = $t.Replace($vorschau, $Domain).Replace('<meta name="robots" content="noindex, follow">', '<meta name="robots" content="index, follow">')
  [IO.File]::WriteAllText($p, $t, $utf8)
}
[IO.File]::WriteAllText((Join-Path $Ziel '.live-paket'), "Erzeugt $(Get-Date -Format s) aus $(git rev-parse --short HEAD). Diese Datei nicht hochladen.`n", $utf8)

# Prüfen
$rest = Get-ChildItem $Ziel -Recurse -Include *.html, *.xml, *.txt | Select-String -SimpleMatch 'sidetwo.github.io'
if ($rest) { throw "Noch Vorschau-Adressen im Paket: $($rest | Out-String)" }
$mailto = Get-ChildItem $Ziel -Recurse -Include *.html | Select-String -SimpleMatch 'mailto:'
if ($mailto) { throw "mailto: im Paket: $($mailto | Out-String)" }
$noindex = Select-String -Path (Join-Path $Ziel 'index.html') -SimpleMatch 'noindex'
if ($noindex) { throw 'Startseite hat noch noindex.' }
$groesse = (Get-ChildItem $Ziel -Recurse -File | Measure-Object Length -Sum).Sum / 1MB
Write-Host ("Live-Paket fertig: {0} ({1} Dateien, {2:N0} MB). Inhalt per FTP ins Domain-Verzeichnis laden, .live-paket weglassen." -f (Resolve-Path $Ziel), $dateien.Count, $groesse)
