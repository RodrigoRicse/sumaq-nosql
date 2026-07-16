[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
. "$PSScriptRoot/hito3-common.ps1"
$raiz = Split-Path -Parent $PSScriptRoot
Push-Location $raiz
try {
    Assert-SumaqRuntime
    Invoke-SumaqMongoScript -RutaScript "/opt/sumaq/scripts/12_prueba_escritura_rechazada.js" -Usuario "consulta"
}
finally { Pop-Location }
