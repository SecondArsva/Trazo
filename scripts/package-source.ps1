$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$version = (Get-Content -LiteralPath (Join-Path $projectRoot 'package.json') -Raw | ConvertFrom-Json).version
$sourceRoot = Join-Path $projectRoot ('releases\source-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
$payload = Join-Path $sourceRoot "Trazo-$version-source"
New-Item -ItemType Directory -Force $payload | Out-Null
$allowed = @('src','public','scripts','tests','third_party','.gitignore','.gitattributes','index.html','package.json','pnpm-lock.yaml','pnpm-workspace.yaml','tsconfig.json','vite.config.mjs','README.md','LICENSE','THIRD_PARTY_NOTICES.md','SECURITY.md','REVISION-SEGURIDAD.md','ANALISIS.md','VERIFICACION.md','Iniciar Trazo.cmd','Detener Trazo.cmd')
foreach ($entry in $allowed) { Copy-Item -LiteralPath (Join-Path $projectRoot $entry) -Destination $payload -Recurse }
$zip = Join-Path $projectRoot "releases\Trazo-$version-source.zip"
Compress-Archive -LiteralPath $payload -DestinationPath $zip
Write-Output "Fuentes listas para revision: $zip"
