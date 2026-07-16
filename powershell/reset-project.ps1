[CmdletBinding()]
param([switch]$Confirmar)

$ErrorActionPreference = "Stop"
if (-not $Confirmar) {
    throw "Operacion destructiva: eliminara contenedores, keyfile y todos los datos. Ejecute nuevamente con -Confirmar."
}

$raiz = Split-Path -Parent $PSScriptRoot
Push-Location $raiz
try {
    Write-Warning "Eliminando contenedores y volumenes persistentes de Sumaq NoSQL."
    docker compose down --volumes --remove-orphans
    if ($LASTEXITCODE -ne 0) { throw "No fue posible reiniciar completamente el proyecto." }
}
finally {
    Pop-Location
}
