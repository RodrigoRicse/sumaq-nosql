[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot

Push-Location $raiz
try {
    $comando = @'
mongosh --quiet --username "$MONGO_ADMIN_USERNAME" --password "$MONGO_ADMIN_PASSWORD" --authenticationDatabase "$MONGO_DATABASE" "$MONGO_DATABASE" --file /opt/sumaq/scripts/04_datos_prueba.js
'@
    docker compose exec -T mongo-primary bash -lc $comando
    if ($LASTEXITCODE -ne 0) { throw "No fue posible cargar los datos de prueba." }
}
finally {
    Pop-Location
}
