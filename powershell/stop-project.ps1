[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot
Push-Location $raiz
try {
    docker compose stop
    if ($LASTEXITCODE -ne 0) { throw "No fue posible detener los servicios." }
}
finally {
    Pop-Location
}
