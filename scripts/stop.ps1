$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$pidFile = Join-Path $projectRoot '.tools\server.pid'
if (-not (Test-Path -LiteralPath $pidFile)) { Write-Host 'Trazo no tiene un servidor registrado.'; exit 0 }
$serverProcessId = [int](Get-Content -LiteralPath $pidFile)
$serverProcess = Get-CimInstance Win32_Process -Filter "ProcessId = $serverProcessId" -ErrorAction SilentlyContinue
$expectedScript = Join-Path $projectRoot 'scripts\serve.mjs'
if ($serverProcess -and $serverProcess.Name -eq 'node.exe' -and $serverProcess.CommandLine.Contains($expectedScript)) {
  Stop-Process -Id $serverProcessId
  Write-Host 'Trazo detenido. Tus proyectos siguen guardados en el navegador.'
} else { Write-Host 'El proceso registrado ya no es el servidor de este proyecto.' }
