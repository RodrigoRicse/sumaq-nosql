[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
. "$PSScriptRoot/hito3-common.ps1"
$raiz = Split-Path -Parent $PSScriptRoot
Push-Location $raiz
try {
    Assert-SumaqRuntime
    Invoke-SumaqMongoScript -RutaScript "/opt/sumaq/scripts/11_verificar_hito3.js" -Usuario "admin" -EntornoAdicional @{
        SUMAQ_QUERY_MODE = "biblioteca"
        SUMAQ_REPORT_MODE = "biblioteca"
    }

    Write-Host "Prueba complementaria E11 con consulta_sumaq:"
    Invoke-SumaqMongoScript -RutaScript "/opt/sumaq/scripts/05_consultas.js" -Usuario "consulta" -EntornoAdicional @{ SUMAQ_QUERY_MODE = "1" }

    Write-Host "Prueba complementaria E12 con consulta_sumaq:"
    Invoke-SumaqMongoScript -RutaScript "/opt/sumaq/scripts/06_funciones_reportes.js" -Usuario "consulta" -EntornoAdicional @{ SUMAQ_REPORT_MODE = "sede" }
}
finally { Pop-Location }
