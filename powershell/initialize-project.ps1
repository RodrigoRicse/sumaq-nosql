[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot

function Esperar-Mongo {
    param([Parameter(Mandatory)][string]$Servicio)

    for ($intento = 1; $intento -le 60; $intento++) {
        docker compose exec -T $Servicio mongosh --quiet --eval 'quit(db.adminCommand({ ping: 1 }).ok ? 0 : 2)' *> $null
        if ($LASTEXITCODE -eq 0) { return }
        Start-Sleep -Seconds 2
    }
    throw "$Servicio no respondio a ping dentro del tiempo esperado."
}

function Invocar-ComoRoot {
    param([Parameter(Mandatory)][string]$ComandoMongosh)

    docker compose exec -T mongo-primary bash -lc $ComandoMongosh
    if ($LASTEXITCODE -ne 0) { throw "Fallo un comando autenticado como administrador de infraestructura." }
}

Push-Location $raiz
try {
    & "$PSScriptRoot/start-project.ps1"

    Write-Host "Esperando disponibilidad de ambos procesos mongod..."
    Esperar-Mongo -Servicio "mongo-primary"
    Esperar-Mongo -Servicio "mongo-secondary"

    $iniciarReplica = @'
mongosh --quiet --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --file /opt/sumaq/docker-scripts/init-replica-set.js
'@
    $iniciado = $false
    for ($intento = 1; $intento -le 60 -and -not $iniciado; $intento++) {
        docker compose exec -T mongo-primary bash -lc $iniciarReplica
        if ($LASTEXITCODE -eq 0) { $iniciado = $true; break }
        Start-Sleep -Seconds 2
    }
    if (-not $iniciado) { throw "No fue posible inicializar o validar el replica set." }

    Write-Host "Esperando PRIMARY y SECONDARY..."
    $comprobarTopologia = @'
mongosh --quiet --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --file /opt/sumaq/docker-scripts/check-topology.js
'@
    $topologiaLista = $false
    for ($intento = 1; $intento -le 60 -and -not $topologiaLista; $intento++) {
        docker compose exec -T mongo-primary bash -lc $comprobarTopologia *> $null
        if ($LASTEXITCODE -eq 0) { $topologiaLista = $true; break }
        Start-Sleep -Seconds 2
    }
    if (-not $topologiaLista) { throw "No se alcanzo la topologia PRIMARY/SECONDARY esperada." }

    $crearUsuarios = @'
mongosh --quiet --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --file /opt/sumaq/docker-scripts/bootstrap-users.js
'@
    Invocar-ComoRoot -ComandoMongosh $crearUsuarios

    $comprobarAdmin = @'
mongosh --quiet --username "$MONGO_ADMIN_USERNAME" --password "$MONGO_ADMIN_PASSWORD" --authenticationDatabase "$MONGO_DATABASE" "$MONGO_DATABASE" --file /opt/sumaq/docker-scripts/check-authentication.js
'@
    docker compose exec -T mongo-primary bash -lc $comprobarAdmin
    if ($LASTEXITCODE -ne 0) { throw "admin_sumaq no pudo autenticarse." }

    $comprobarConsulta = @'
mongosh --quiet --username "$MONGO_READONLY_USERNAME" --password "$MONGO_READONLY_PASSWORD" --authenticationDatabase "$MONGO_DATABASE" "$MONGO_DATABASE" --file /opt/sumaq/docker-scripts/check-authentication.js
'@
    docker compose exec -T mongo-primary bash -lc $comprobarConsulta
    if ($LASTEXITCODE -ne 0) { throw "consulta_sumaq no pudo autenticarse." }

    Write-Host "Inicializacion completada: rsSumaq tiene PRIMARY, SECONDARY y usuarios autenticados."
}
finally {
    Pop-Location
}
