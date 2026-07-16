[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot
. "$PSScriptRoot/hito3-common.ps1"
$resultados = [System.Collections.Generic.List[object]]::new()

function Registrar-Prueba {
    param(
        [Parameter(Mandatory)][string]$Nombre,
        [Parameter(Mandatory)][scriptblock]$Accion
    )
    try {
        & $Accion
        $resultados.Add([pscustomobject]@{ Prueba = $Nombre; Estado = "PASS"; Detalle = "Correcto" })
        Write-Host "[PASS] $Nombre"
    }
    catch {
        $resultados.Add([pscustomobject]@{ Prueba = $Nombre; Estado = "FAIL"; Detalle = $_.Exception.Message })
        Write-Host "[FAIL] $Nombre - $($_.Exception.Message)"
    }
}

function Confirmar-Topologia {
    $valores = Get-SumaqEnvironment
    $comando = @'
mongosh --quiet --username "$MONGO_RUN_USERNAME" --password "$MONGO_RUN_PASSWORD" --authenticationDatabase admin --file /opt/sumaq/docker-scripts/check-topology.js
'@
    for ($intento = 0; $intento -lt 60; $intento++) {
        docker compose exec -T `
            -e "MONGO_RUN_USERNAME=$($valores.MONGO_ROOT_USERNAME)" `
            -e "MONGO_RUN_PASSWORD=$($valores.MONGO_ROOT_PASSWORD)" `
            mongo-primary bash -lc $comando *> $null
        if ($LASTEXITCODE -eq 0) { return }
        Start-Sleep -Seconds 2
    }
    throw "La topologia PRIMARY/SECONDARY no se estabilizo dentro del tiempo esperado."
}

function Esperar-Salud {
    foreach ($contenedor in @("mongo-primary", "mongo-secondary")) {
        $listo = $false
        for ($intento = 0; $intento -lt 60; $intento++) {
            $salud = docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' $contenedor 2>$null
            if ($salud -eq "healthy") { $listo = $true; break }
            Start-Sleep -Seconds 2
        }
        if (-not $listo) { throw "$contenedor no alcanzo el estado healthy." }
    }
}

Push-Location $raiz
try {
    Registrar-Prueba "Docker, contenedores y topologia rsSumaq" {
        Assert-SumaqRuntime
        Confirmar-Topologia
    }

    Registrar-Prueba "Primera ejecucion idempotente del script final" {
        & "$raiz/entregables/script_bd/ejecutar-script-completo.ps1" *> $null
    }

    Registrar-Prueba "Segunda ejecucion idempotente del script final" {
        & "$raiz/entregables/script_bd/ejecutar-script-completo.ps1" *> $null
    }

    Registrar-Prueba "Persistencia tras reinicio normal" {
        $antes = (& "$raiz/powershell/show-data-summary.ps1" -Modo conteos | Out-String).Trim()
        $preferenciaAnterior = $ErrorActionPreference
        $ErrorActionPreference = "Continue"
        docker compose restart mongo-primary mongo-secondary 2>&1 | Out-Null
        $codigoReinicio = $LASTEXITCODE
        $ErrorActionPreference = $preferenciaAnterior
        if ($codigoReinicio -ne 0) { throw "Fallo docker compose restart." }
        Esperar-Salud
        Confirmar-Topologia
        $despues = (& "$raiz/powershell/show-data-summary.ps1" -Modo conteos | Out-String).Trim()
        if ($antes -ne $despues) { throw "Los conteos cambiaron despues del reinicio." }
    }

    Registrar-Prueba "Conteos, validadores, fragmentacion, codigos, BSON y replicacion" {
        & "$raiz/powershell/verify-data.ps1" *> $null
    }

    Registrar-Prueba "Consultas, pipelines, indices y lectura con consulta_sumaq" {
        & "$raiz/powershell/verify-hito3.ps1" *> $null
    }

    Registrar-Prueba "Escritura rechazada para consulta_sumaq" {
        & "$raiz/powershell/test-readonly-denial.ps1" *> $null
    }

    Registrar-Prueba "Archivos entregables legibles" {
        $requeridos = @(
            "entregables/script_bd/SumaqNoSQL_ScriptCompleto.js",
            "entregables/script_bd/ejecutar-script-completo.ps1",
            "entregables/script_bd/README_SCRIPT.md",
            "diagramas/modelo_logico.mmd",
            "diagramas/fragmentacion_horizontal.mmd",
            "diagramas/replicacion_dos_nodos.mmd",
            "docs/MATRIZ_CUMPLIMIENTO.md",
            "docs/RESULTADOS_TECNICOS.md",
            "evidencias/GUIA_CAPTURAS.md"
        )
        foreach ($rutaRelativa in $requeridos) {
            $ruta = Join-Path $raiz $rutaRelativa
            if (-not (Test-Path -LiteralPath $ruta) -or (Get-Item -LiteralPath $ruta).Length -eq 0) {
                throw "Falta o esta vacio: $rutaRelativa"
            }
        }
    }

    Registrar-Prueba "Seguridad y estado de Git" {
        $envRastreado = @(git ls-files -- .env)
        if ($envRastreado.Count -ne 0) { throw ".env esta rastreado por Git." }

        $rutasRastreadas = @(git ls-files)
        $keyfiles = $rutasRastreadas | Where-Object { $_ -match '(^|/)(keyfile|.*\.key|.*\.keyfile)$' }
        if ($keyfiles) { throw "Existe un keyfile rastreado por Git." }

        $valores = Get-SumaqEnvironment
        $secretos = @($valores.MONGO_ROOT_PASSWORD, $valores.MONGO_ADMIN_PASSWORD, $valores.MONGO_READONLY_PASSWORD)
        $archivos = Get-ChildItem -LiteralPath $raiz -Recurse -File | Where-Object {
            $_.FullName -notlike "$raiz\.git\*" -and $_.FullName -ne (Join-Path $raiz ".env")
        }
        foreach ($secreto in $secretos) {
            if ([string]::IsNullOrWhiteSpace($secreto)) { throw "Una clave requerida esta vacia." }
            foreach ($archivo in $archivos) {
                if (Select-String -LiteralPath $archivo.FullName -SimpleMatch $secreto -Quiet -ErrorAction SilentlyContinue) {
                    throw "Una contrasena local aparece fuera de .env: $($archivo.FullName)"
                }
            }
        }
    }

    Write-Host "`n=== Resumen de auditoria final ==="
    $resultados | Format-Table -AutoSize
    $estadoGit = git status --short --branch
    Write-Host "Estado de Git durante la auditoria:"
    $estadoGit | ForEach-Object { Write-Host $_ }

    if ($resultados.Estado -contains "FAIL") {
        Write-Host "AUDITORIA FINAL: FAIL"
        exit 1
    }
    Write-Host "AUDITORIA FINAL: PASS"
}
finally {
    Pop-Location
}
