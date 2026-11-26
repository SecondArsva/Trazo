param([string]$ArchivePath)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$runtimeVersion = '24.22.3'
$expectedHash = 'e612af99f626ab415ea225af6bce5c971feb448cb5cae250bb1c3fa50c5f7d9f'
if (-not $ArchivePath) { $ArchivePath = Join-Path $projectRoot ".tools\official-node\node-v$runtimeVersion-win-x64.zip" }
if (-not (Test-Path -LiteralPath $ArchivePath)) { throw "Descarga https://nodejs.org/dist/v$runtimeVersion/node-v$runtimeVersion-win-x64.zip y pasa su ruta con -ArchivePath." }
if ((Get-FileHash -LiteralPath $ArchivePath -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expectedHash) { throw 'El SHA-256 no coincide con el publicado por Node.js. No se generara el paquete.' }
if (-not (Test-Path -LiteralPath (Join-Path $projectRoot 'dist\index.html'))) { throw 'Ejecuta pnpm build antes de empaquetar.' }
$packageVersion = (Get-Content -LiteralPath (Join-Path $projectRoot 'package.json') -Raw | ConvertFrom-Json).version
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$releaseRoot = Join-Path $projectRoot 'releases'
$stage = Join-Path $releaseRoot "staging-$stamp"
$payload = Join-Path $stage "Trazo-$packageVersion-Windows-x64"
$runtimeStage = Join-Path $stage 'verified-runtime'
New-Item -ItemType Directory -Force -Path $payload | Out-Null
Expand-Archive -LiteralPath $ArchivePath -DestinationPath $runtimeStage
New-Item -ItemType Directory -Force -Path (Join-Path $payload '.tools'), (Join-Path $payload 'scripts'), (Join-Path $payload 'licenses') | Out-Null
# Explicit allowlist: never package .tools, user scenes, repository metadata or caches.
Copy-Item -LiteralPath (Join-Path $projectRoot 'dist') -Destination $payload -Recurse
foreach ($file in @('Iniciar Trazo.cmd','Detener Trazo.cmd','README.md','LICENSE','THIRD_PARTY_NOTICES.md','SECURITY.md')) {
  Copy-Item -LiteralPath (Join-Path $projectRoot $file) -Destination $payload
}
foreach ($file in @('start.ps1','stop.ps1','serve.mjs')) {
  Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination (Join-Path $payload 'scripts')
}
$verifiedRuntime = Join-Path $runtimeStage "node-v$runtimeVersion-win-x64"
Copy-Item -LiteralPath (Join-Path $verifiedRuntime 'node.exe') -Destination (Join-Path $payload '.tools')
Copy-Item -LiteralPath (Join-Path $verifiedRuntime 'LICENSE') -Destination (Join-Path $payload 'licenses\NODE-LICENSE.txt')
$nodeExecutable = (Get-Command node -ErrorAction Stop).Source
& $nodeExecutable (Join-Path $PSScriptRoot 'licenses.mjs') (Join-Path $payload 'licenses')
if ($LASTEXITCODE -ne 0) { throw 'No se pudieron recopilar los avisos de terceros.' }
$zipPath = Join-Path $releaseRoot "Trazo-$packageVersion-Windows-x64-$stamp.zip"
Compress-Archive -Path $payload -DestinationPath $zipPath -CompressionLevel Optimal
$hash = (Get-FileHash -LiteralPath $zipPath -Algorithm SHA256).Hash.ToLowerInvariant()
Set-Content -LiteralPath ($zipPath + '.sha256') -Encoding ascii -Value "$hash  $(Split-Path $zipPath -Leaf)"
Write-Output "Paquete portable: $zipPath"
Write-Output "SHA-256: $hash"
