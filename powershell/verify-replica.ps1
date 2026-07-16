[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot

function Invocar-Docker {
    param([Parameter(Mandatory)][string[]]$Argumentos)
    & docker @Argumentos
    if ($LASTEXITCODE -ne 0) { throw "Fallo: docker $($Argumentos -join ' ')" }
}

Push-Location $raiz
try {
    $mostrarReplica = @'
mongosh --quiet --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --file /opt/sumaq/docker-scripts/report-replica.js
'@
    $escribirPrueba = @'
mongosh --quiet --username "$MONGO_ADMIN_USERNAME" --password "$MONGO_ADMIN_PASSWORD" --authenticationDatabase "$MONGO_DATABASE" "$MONGO_DATABASE" --file /opt/sumaq/scripts/08_pruebas_replicacion.js
'@
    $leerPrueba = @'
mongosh --quiet --host localhost --username "$MONGO_ADMIN_USERNAME" --password "$MONGO_ADMIN_PASSWORD" --authenticationDatabase "$MONGO_DATABASE" "$MONGO_DATABASE" --file /opt/sumaq/scripts/08_pruebas_replicacion.js
'@

    Write-Host "Estado y configuracion del replica set:"
    Invocar-Docker -Argumentos @("compose", "exec", "-T", "mongo-primary", "bash", "-lc", $mostrarReplica)

    Write-Host "Escribiendo documento de prueba mediante admin_sumaq..."
    Invocar-Docker -Argumentos @("compose", "exec", "-T", "-e", "SUMAQ_TEST_MODE=write", "mongo-primary", "bash", "-lc", $escribirPrueba)

    Write-Host "Leyendo el documento directamente en el secundario..."
    Invocar-Docker -Argumentos @("compose", "exec", "-T", "-e", "SUMAQ_TEST_MODE=read-secondary", "mongo-secondary", "bash", "-lc", $leerPrueba)

    Write-Host "Verificacion de topologia, configuracion y replicacion completada."
}
finally {
    Pop-Location
}
