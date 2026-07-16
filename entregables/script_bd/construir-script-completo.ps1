[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$raiz = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
$salida = Join-Path $PSScriptRoot "SumaqNoSQL_ScriptCompleto.js"
$partes = [System.Collections.Generic.List[string]]::new()

function Agregar-Texto {
    param([Parameter(Mandatory)][string]$Texto)
    $partes.Add($Texto.TrimEnd())
}

function Agregar-ScriptCanonico {
    param(
        [Parameter(Mandatory)][string]$Titulo,
        [Parameter(Mandatory)][string]$RutaRelativa,
        [switch]$EnBloque
    )
    $ruta = Join-Path $raiz $RutaRelativa
    if (-not (Test-Path -LiteralPath $ruta)) { throw "Falta la fuente canonica $RutaRelativa." }
    $contenido = [System.IO.File]::ReadAllText($ruta)
    $encabezado = "// ============================================================================`n// $Titulo`n// Fuente canonica: $RutaRelativa`n// ============================================================================"
    if ($EnBloque) { Agregar-Texto "$encabezado`n(() => {`n$contenido`n})();" }
    else { Agregar-Texto "$encabezado`n$contenido" }
}

Agregar-Texto @'
// Sumaq NoSQL - Script completo de base de datos
// Archivo generado desde las fuentes canonicas mediante construir-script-completo.ps1.
// No contiene contrasenas, keyfiles ni configuracion de infraestructura.

const SUMAQ_DATABASE = process.env.MONGO_DATABASE || process.env.MONGO_RUN_DATABASE || "sumaq_nosql";
db = db.getSiblingDB(SUMAQ_DATABASE);
print(`Base de datos seleccionada: ${SUMAQ_DATABASE}`);
'@

Agregar-ScriptCanonico "1-3. Colecciones y validadores JSON Schema" "scripts/03_crear_colecciones.js" -EnBloque
Agregar-ScriptCanonico "4-8. Datos deterministas de sedes, productos, clientes y pedidos" "scripts/04_datos_prueba.js" -EnBloque

Agregar-Texto @'
// ============================================================================
// 9. Validacion de fragmentacion horizontal
// ============================================================================
{
  const baseFragmentacion = db.getSiblingDB(SUMAQ_DATABASE);
  const s01Correctos = baseFragmentacion.pedidos_s01.countDocuments({ sede_id: "S01", sede_nombre: "Sumaq Centro" });
  const s01Incorrectos = baseFragmentacion.pedidos_s01.countDocuments({ $or: [{ sede_id: { $ne: "S01" } }, { sede_nombre: { $ne: "Sumaq Centro" } }] });
  const s02Correctos = baseFragmentacion.pedidos_s02.countDocuments({ sede_id: "S02", sede_nombre: "Sumaq Norte" });
  const s02Incorrectos = baseFragmentacion.pedidos_s02.countDocuments({ $or: [{ sede_id: { $ne: "S02" } }, { sede_nombre: { $ne: "Sumaq Norte" } }] });
  if (s01Correctos !== 20 || s02Correctos !== 20 || s01Incorrectos !== 0 || s02Incorrectos !== 0) {
    throw new Error("La fragmentacion horizontal no coincide con 20 pedidos correctos por sede.");
  }
  printjson({ fragmentacion: { S01_correctos: s01Correctos, S01_incorrectos: s01Incorrectos, S02_correctos: s02Correctos, S02_incorrectos: s02Incorrectos } });
}
'@

Agregar-ScriptCanonico "10. Tres consultas NoSQL" "scripts/05_consultas.js"
Agregar-ScriptCanonico "11. Tres funciones con Aggregation Pipelines" "scripts/06_funciones_reportes.js"
Agregar-ScriptCanonico "12-13. Creacion y verificacion de indices" "scripts/07_indices.js"

Agregar-Texto @'
// ============================================================================
// 14-15. Creacion o comprobacion segura de usuarios del proyecto
// ============================================================================
{
  const baseUsuarios = db.getSiblingDB(SUMAQ_DATABASE);
  const definicionesUsuarios = [
    {
      variableNombre: "MONGO_ADMIN_USERNAME",
      variableClave: "MONGO_ADMIN_PASSWORD",
      roles: [{ role: "readWrite", db: SUMAQ_DATABASE }, { role: "dbAdmin", db: SUMAQ_DATABASE }]
    },
    {
      variableNombre: "MONGO_READONLY_USERNAME",
      variableClave: "MONGO_READONLY_PASSWORD",
      roles: [{ role: "read", db: SUMAQ_DATABASE }]
    }
  ];

  for (const definicion of definicionesUsuarios) {
    const nombre = process.env[definicion.variableNombre];
    if (!nombre) throw new Error(`Falta ${definicion.variableNombre}.`);
    const existente = baseUsuarios.getUser(nombre);
    if (existente === null) {
      const clave = process.env[definicion.variableClave];
      if (!clave) throw new Error(`Falta ${definicion.variableClave} para crear ${nombre}.`);
      baseUsuarios.createUser({ user: nombre, pwd: clave, roles: definicion.roles });
      print(`Usuario ${nombre}: creado.`);
    } else {
      const rolesCorrectos = definicion.roles.every((esperado) => existente.roles.some((actual) => actual.role === esperado.role && actual.db === esperado.db));
      if (!rolesCorrectos) throw new Error(`Usuario ${nombre}: roles existentes no coinciden con el diseno.`);
      print(`Usuario ${nombre}: ya existia con los roles requeridos.`);
    }
  }
}

// ============================================================================
// 16. Resumen final de conteos
// ============================================================================
{
  const baseResumen = db.getSiblingDB(SUMAQ_DATABASE);
  const conteos = {};
  const esperados = { sedes: 2, productos: 12, clientes: 10, pedidos_s01: 20, pedidos_s02: 20 };
  for (const [coleccion, esperado] of Object.entries(esperados)) {
    conteos[coleccion] = baseResumen.getCollection(coleccion).countDocuments({});
    if (conteos[coleccion] !== esperado) throw new Error(`${coleccion}: esperado=${esperado}, obtenido=${conteos[coleccion]}.`);
  }
  print("Resumen final del script completo:");
  printjson(conteos);
  print("SumaqNoSQL_ScriptCompleto.js finalizo correctamente.");
}
'@

$contenidoFinal = ($partes -join "`n`n") + "`n"
[System.IO.File]::WriteAllText($salida, $contenidoFinal, [System.Text.UTF8Encoding]::new($false))
Write-Host "Script completo generado desde fuentes canonicas: $salida"
