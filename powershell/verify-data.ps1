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
    $verificarPrimario = @'
mongosh --quiet --username "$MONGO_ADMIN_USERNAME" --password "$MONGO_ADMIN_PASSWORD" --authenticationDatabase "$MONGO_DATABASE" "$MONGO_DATABASE" --file /opt/sumaq/scripts/09_verificar_datos.js
'@
    $verificarSecundario = @'
mongosh --quiet --host localhost --username "$MONGO_ADMIN_USERNAME" --password "$MONGO_ADMIN_PASSWORD" --authenticationDatabase "$MONGO_DATABASE" "$MONGO_DATABASE" --file /opt/sumaq/scripts/09_verificar_datos.js
'@

    Write-Host "Verificando esquema, datos, tipos y rechazo de documento invalido en PRIMARY..."
    Invocar-Docker -Argumentos @("compose", "exec", "-T", "-e", "SUMAQ_VERIFY_MODE=primary", "mongo-primary", "bash", "-lc", $verificarPrimario)

    Write-Host "Verificando replicacion mediante lectura directa en SECONDARY..."
    Invocar-Docker -Argumentos @("compose", "exec", "-T", "-e", "SUMAQ_VERIFY_MODE=secondary", "mongo-secondary", "bash", "-lc", $verificarSecundario)

    Write-Host "Verificacion completa del Hito 2 superada."
}
finally {
    Pop-Location
}
