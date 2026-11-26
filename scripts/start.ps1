param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$nodeExecutable = Join-Path $projectRoot '.tools\node.exe'
if (-not (Test-Path -LiteralPath $nodeExecutable)) {
  $nodeExecutable = (Get-Command node -ErrorAction SilentlyContinue).Source
}
if (-not $nodeExecutable) { throw 'No se encuentra Node.js. Instala Node.js LTS y vuelve a abrir Trazo.' }
$env:NODE_OPTIONS = $null
$env:NODE_PATH = $null
if (-not (Test-Path -LiteralPath (Join-Path $projectRoot 'dist\index.html'))) { throw 'Falta la compilacion de Trazo. Consulta README.md.' }
$running = $false
try { $response = Invoke-RestMethod -Uri 'http://127.0.0.1:4173/trazo-health' -TimeoutSec 2; $running = $response.app -eq 'trazo-local' } catch {}
if (-not $running) {
  New-Item -ItemType Directory -Force -Path (Join-Path $projectRoot '.tools') | Out-Null
  $serverScript = Join-Path $projectRoot 'scripts\serve.mjs'
  $serverProcess = Start-Process -FilePath $nodeExecutable -ArgumentList @('"' + $serverScript + '"') -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru
  Set-Content -LiteralPath (Join-Path $projectRoot '.tools\server.pid') -Value $serverProcess.Id
  for ($attempt = 0; $attempt -lt 25; $attempt++) {
    Start-Sleep -Milliseconds 200
    try { $response = Invoke-RestMethod -Uri 'http://127.0.0.1:4173/trazo-health' -TimeoutSec 1; if ($response.app -eq 'trazo-local') { $running = $true; break } } catch {}
    if ($serverProcess.HasExited) { break }
  }
}
if (-not $running) { throw 'No se pudo iniciar Trazo. Comprueba si otro programa esta usando el puerto 4173.' }
$listener = Get-NetTCPConnection -LocalAddress '127.0.0.1' -LocalPort 4173 -State Listen -ErrorAction Stop | Select-Object -First 1
$ownerProcess = Get-CimInstance Win32_Process -Filter "ProcessId = $($listener.OwningProcess)"
$expectedScript = Join-Path $projectRoot 'scripts\serve.mjs'
if (-not $ownerProcess -or $ownerProcess.Name -ne 'node.exe' -or -not $ownerProcess.CommandLine.Contains('"' + $expectedScript + '"') -or $ownerProcess.ExecutablePath -ne $nodeExecutable) {
  $ownerDetails = if ($ownerProcess -and $ownerProcess.ExecutablePath) { $ownerProcess.ExecutablePath } else { 'Proceso no identificado' }
  throw "El puerto 4173 ya esta ocupado por: $ownerDetails. Si es otra copia de Trazo, ejecuta Detener Trazo.cmd en la carpeta de esa copia y vuelve a iniciar esta. Cerrar la pestana del navegador no detiene el servidor. Tus proyectos siguen guardados en el navegador."
}
if (-not $NoBrowser) { Start-Process 'http://127.0.0.1:4173' }
