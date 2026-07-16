[CmdletBinding()]
param(
    [ValidateSet("comparar", "crear", "verificar")][string]$Modo = "comparar"
)

$ErrorActionPreference = "Stop"
. "$PSScriptRoot/hito3-common.ps1"
$raiz = Split-Path -Parent $PSScriptRoot
Push-Location $raiz
try {
    Assert-SumaqRuntime
    Invoke-SumaqMongoScript -RutaScript "/opt/sumaq/scripts/07_indices.js" -Usuario "admin" -EntornoAdicional @{ SUMAQ_INDEX_MODE = $Modo }
}
finally { Pop-Location }
