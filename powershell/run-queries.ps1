[CmdletBinding()]
param(
    [ValidateSet("todas", "1", "2", "3")][string]$Consulta = "todas",
    [switch]$SoloLectura
)

$ErrorActionPreference = "Stop"
. "$PSScriptRoot/hito3-common.ps1"
$raiz = Split-Path -Parent $PSScriptRoot
Push-Location $raiz
try {
    Assert-SumaqRuntime
    $usuario = if ($SoloLectura) { "consulta" } else { "admin" }
    Invoke-SumaqMongoScript -RutaScript "/opt/sumaq/scripts/05_consultas.js" -Usuario $usuario -EntornoAdicional @{ SUMAQ_QUERY_MODE = $Consulta }
}
finally { Pop-Location }
