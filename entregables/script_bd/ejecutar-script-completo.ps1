[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$raiz = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
. (Join-Path $raiz "powershell/hito3-common.ps1")

Push-Location $raiz
try {
    Assert-SumaqRuntime
    $valores = Get-SumaqEnvironment
    foreach ($variable in @(
        "MONGO_ROOT_USERNAME", "MONGO_ROOT_PASSWORD", "MONGO_DATABASE",
        "MONGO_ADMIN_USERNAME", "MONGO_ADMIN_PASSWORD",
        "MONGO_READONLY_USERNAME", "MONGO_READONLY_PASSWORD"
    )) {
        if (-not $valores.ContainsKey($variable) -or [string]::IsNullOrWhiteSpace($valores[$variable])) {
            throw "Falta $variable en .env."
        }
    }

    & (Join-Path $PSScriptRoot "construir-script-completo.ps1")

    $comandoTopologia = @'
mongosh --quiet --username "$MONGO_RUN_USERNAME" --password "$MONGO_RUN_PASSWORD" --authenticationDatabase admin --file /opt/sumaq/docker-scripts/check-topology.js
'@
    docker compose exec -T `
        -e "MONGO_RUN_USERNAME=$($valores.MONGO_ROOT_USERNAME)" `
        -e "MONGO_RUN_PASSWORD=$($valores.MONGO_ROOT_PASSWORD)" `
        mongo-primary bash -lc $comandoTopologia
    if ($LASTEXITCODE -ne 0) { throw "rsSumaq no tiene la topologia PRIMARY/SECONDARY esperada." }

    $scriptLocal = Join-Path $PSScriptRoot "SumaqNoSQL_ScriptCompleto.js"
    docker cp --quiet $scriptLocal "mongo-primary:/tmp/SumaqNoSQL_ScriptCompleto.js"
    if ($LASTEXITCODE -ne 0) { throw "No se pudo copiar el script completo al contenedor." }

    $comandoScript = @'
mongosh --quiet --username "$MONGO_RUN_USERNAME" --password "$MONGO_RUN_PASSWORD" --authenticationDatabase admin --file /tmp/SumaqNoSQL_ScriptCompleto.js
'@
    $argumentos = @(
        "compose", "exec", "-T",
        "-e", "MONGO_RUN_USERNAME=$($valores.MONGO_ROOT_USERNAME)",
        "-e", "MONGO_RUN_PASSWORD=$($valores.MONGO_ROOT_PASSWORD)",
        "-e", "MONGO_DATABASE=$($valores.MONGO_DATABASE)",
        "-e", "MONGO_ADMIN_USERNAME=$($valores.MONGO_ADMIN_USERNAME)",
        "-e", "MONGO_ADMIN_PASSWORD=$($valores.MONGO_ADMIN_PASSWORD)",
        "-e", "MONGO_READONLY_USERNAME=$($valores.MONGO_READONLY_USERNAME)",
        "-e", "MONGO_READONLY_PASSWORD=$($valores.MONGO_READONLY_PASSWORD)",
        "-e", "SUMAQ_QUERY_MODE=todas",
        "-e", "SUMAQ_REPORT_MODE=todos",
        "-e", "SUMAQ_INDEX_MODE=crear",
        "mongo-primary", "bash", "-lc", $comandoScript
    )
    & docker @argumentos
    if ($LASTEXITCODE -ne 0) { throw "El script completo fallo." }

    & (Join-Path $raiz "powershell/verify-data.ps1")
    if ($LASTEXITCODE -ne 0) { throw "La comprobacion final de datos o replicacion fallo." }
    Write-Host "Ejecucion completa correcta: esquema, datos, consultas, reportes, indices, usuarios y replicacion verificados."
}
finally {
    Pop-Location
}
