[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot

Push-Location $raiz
try {
    if (-not (Test-Path -LiteralPath ".env")) {
        throw "Falta .env. Copie .env.example como .env y reemplace las credenciales de ejemplo."
    }
    docker info *> $null
    if ($LASTEXITCODE -ne 0) { throw "Docker Desktop no esta disponible." }

    docker compose config --quiet
    if ($LASTEXITCODE -ne 0) { throw "compose.yaml no es valido." }

    docker compose up -d
    if ($LASTEXITCODE -ne 0) { throw "No fue posible iniciar los servicios." }
}
finally {
    Pop-Location
}
