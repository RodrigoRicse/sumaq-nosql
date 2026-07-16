[CmdletBinding()]
param(
    [ValidateSet("todos", "sede", "productos", "modalidad")][string]$Reporte = "todos",
    [switch]$SoloLectura
)

$ErrorActionPreference = "Stop"
. "$PSScriptRoot/hito3-common.ps1"
$raiz = Split-Path -Parent $PSScriptRoot
Push-Location $raiz
try {
    Assert-SumaqRuntime
    $usuario = if ($SoloLectura) { "consulta" } else { "admin" }
    Invoke-SumaqMongoScript -RutaScript "/opt/sumaq/scripts/06_funciones_reportes.js" -Usuario $usuario -EntornoAdicional @{ SUMAQ_REPORT_MODE = $Reporte }
}
finally { Pop-Location }
