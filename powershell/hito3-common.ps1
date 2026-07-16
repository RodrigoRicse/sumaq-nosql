function Get-SumaqEnvironment {
    $raiz = Split-Path -Parent $PSScriptRoot
    $rutaEnv = Join-Path $raiz ".env"
    if (-not (Test-Path -LiteralPath $rutaEnv)) { throw "Falta el archivo local .env." }

    $valores = @{}
    foreach ($linea in Get-Content -LiteralPath $rutaEnv) {
        $texto = $linea.Trim()
        if ($texto.Length -eq 0 -or $texto.StartsWith("#")) { continue }
        $separador = $texto.IndexOf("=")
        if ($separador -lt 1) { continue }
        $valores[$texto.Substring(0, $separador)] = $texto.Substring($separador + 1)
    }
    return $valores
}

function Assert-SumaqRuntime {
    docker info *> $null
    if ($LASTEXITCODE -ne 0) { throw "Docker Desktop no esta disponible." }

    foreach ($contenedor in @("mongo-primary", "mongo-secondary")) {
        $salud = docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' $contenedor 2>$null
        if ($LASTEXITCODE -ne 0 -or $salud -ne "healthy") { throw "$contenedor no esta saludable." }
    }
}

function Invoke-SumaqMongoScript {
    param(
        [Parameter(Mandatory)][string]$RutaScript,
        [ValidateSet("admin", "consulta")][string]$Usuario = "admin",
        [hashtable]$EntornoAdicional = @{}
    )

    $valores = Get-SumaqEnvironment
    foreach ($variable in @("MONGO_DATABASE", "MONGO_ADMIN_USERNAME", "MONGO_ADMIN_PASSWORD", "MONGO_READONLY_USERNAME", "MONGO_READONLY_PASSWORD")) {
        if (-not $valores.ContainsKey($variable) -or [string]::IsNullOrWhiteSpace($valores[$variable])) {
            throw "Falta $variable en .env."
        }
    }

    $nombreUsuario = if ($Usuario -eq "consulta") { $valores.MONGO_READONLY_USERNAME } else { $valores.MONGO_ADMIN_USERNAME }
    $claveUsuario = if ($Usuario -eq "consulta") { $valores.MONGO_READONLY_PASSWORD } else { $valores.MONGO_ADMIN_PASSWORD }
    $argumentos = @(
        "compose", "exec", "-T",
        "-e", "MONGO_RUN_USERNAME=$nombreUsuario",
        "-e", "MONGO_RUN_PASSWORD=$claveUsuario",
        "-e", "MONGO_RUN_DATABASE=$($valores.MONGO_DATABASE)",
        "-e", "SUMAQ_SCRIPT_PATH=$RutaScript"
    )
    foreach ($clave in ($EntornoAdicional.Keys | Sort-Object)) {
        $argumentos += @("-e", "$clave=$($EntornoAdicional[$clave])")
    }
    $argumentos += @("mongo-primary", "bash", "-lc")
    $comando = @'
mongosh --quiet --username "$MONGO_RUN_USERNAME" --password "$MONGO_RUN_PASSWORD" --authenticationDatabase "$MONGO_RUN_DATABASE" "$MONGO_RUN_DATABASE" --file "$SUMAQ_SCRIPT_PATH"
'@
    $argumentos += $comando

    & docker @argumentos
    if ($LASTEXITCODE -ne 0) { throw "La ejecucion de $RutaScript fallo." }
}
