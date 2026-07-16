[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidateSet("conteos", "fragmentos", "secundario")]
    [string]$Modo
)

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot

Push-Location $raiz
try {
    $servicio = if ($Modo -eq "secundario") { "mongo-secondary" } else { "mongo-primary" }
    $hostMongosh = if ($Modo -eq "secundario") { "--host localhost" } else { "" }
    $comando = @"
mongosh --quiet $hostMongosh --username `"`$MONGO_ADMIN_USERNAME`" --password `"`$MONGO_ADMIN_PASSWORD`" --authenticationDatabase `"`$MONGO_DATABASE`" `"`$MONGO_DATABASE`" --file /opt/sumaq/scripts/10_resumen_hito2.js
"@
    docker compose exec -T -e "SUMAQ_REPORT_MODE=$Modo" $servicio bash -lc $comando
    if ($LASTEXITCODE -ne 0) { throw "No fue posible mostrar el resumen solicitado: $Modo." }
}
finally {
    Pop-Location
}
