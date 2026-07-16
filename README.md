# Sumaq NoSQL

Proyecto académico individual de MongoDB distribuido para pedidos y ventas de **Sumaq Centro** y **Sumaq Norte**.

## Requisitos

- Windows con PowerShell 5.1 o superior.
- Docker Desktop con Docker Compose.
- Git.

Se usa la imagen oficial fijada `mongo:8.0.13`. La etiqueta explícita hace reproducible el entorno y evita cambios inesperados de `latest`.

## Estado verificado

Los Hitos 1, 2, 3 y 4 fueron comprobados localmente el 15 de julio de 2026 con Docker Desktop en Windows. La réplica autenticada continúa saludable, conserva los datos académicos y dispone de consultas, reportes, índices, entregables y auditoría técnica reproducible. Los resultados resumidos están en [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## Preparación inicial

Desde la raíz del repositorio:

```powershell
Copy-Item .env.example .env
notepad .env
```

Reemplace todas las claves marcadas con `CAMBIAR`. El archivo `.env` está excluido de Git y nunca debe compartirse.

## Comandos exactos

Primera inicialización completa (levanta servicios, configura el replica set y crea usuarios):

```powershell
.\powershell\initialize-project.ps1
```

Iniciar nuevamente conservando datos:

```powershell
.\powershell\start-project.ps1
```

Reinicio normal de los procesos, conservando datos e índices:

```powershell
docker compose restart mongo-primary mongo-secondary
```

Comprobar topología y replicación:

```powershell
.\powershell\verify-replica.ps1
```

## Hito 2: esquema y datos académicos

Crear o actualizar las cinco colecciones y sus validadores JSON Schema:

```powershell
.\powershell\create-schema.ps1
```

Cargar o conservar el conjunto determinístico de datos:

```powershell
.\powershell\load-sample-data.ps1
```

Verificar validadores, conteos, referencias, importes, fragmentación, tipos BSON, rechazo de documentos inválidos y replicación:

```powershell
.\powershell\verify-data.ps1
```

Consultar únicamente los conteos:

```powershell
.\powershell\show-data-summary.ps1 -Modo conteos
```

Comprobar los dos fragmentos lógicos:

```powershell
.\powershell\show-data-summary.ps1 -Modo fragmentos
```

Leer un pedido directamente desde el secundario con `secondaryPreferred`:

```powershell
.\powershell\show-data-summary.ps1 -Modo secundario
```

Los scripts deben ejecutarse en el orden `create-schema`, `load-sample-data` y `verify-data` la primera vez. Las dos primeras operaciones son idempotentes: una segunda carga conserva los 64 documentos esperados sin duplicarlos.

## Hito 3: consultas, reportes e índices

Ejecutar las tres consultas o una consulta específica:

```powershell
.\powershell\run-queries.ps1
.\powershell\run-queries.ps1 -Consulta 1
.\powershell\run-queries.ps1 -Consulta 2
.\powershell\run-queries.ps1 -Consulta 3
```

Ejecutar las tres funciones o un reporte específico:

```powershell
.\powershell\run-reports.ps1
.\powershell\run-reports.ps1 -Reporte sede
.\powershell\run-reports.ps1 -Reporte productos
.\powershell\run-reports.ps1 -Reporte modalidad
```

Comparar `explain("executionStats")` antes y después del índice. Este comando elimina controladamente solo `idx_modalidad_estado_fecha`, registra el plan previo y lo recrea en ambos fragmentos:

```powershell
.\powershell\test-index.ps1 -Modo comparar
```

Crear idempotentemente o verificar el índice sin ejecutar la comparación:

```powershell
.\powershell\test-index.ps1 -Modo crear
.\powershell\test-index.ps1 -Modo verificar
```

Ejecutar todas las verificaciones del Hito 3, incluida una consulta y un pipeline con `consulta_sumaq`:

```powershell
.\powershell\verify-hito3.ps1
```

Ejecutar manualmente lecturas con `consulta_sumaq`:

```powershell
.\powershell\run-queries.ps1 -Consulta 1 -SoloLectura
.\powershell\run-reports.ps1 -Reporte sede -SoloLectura
```

Los comandos leen las credenciales desde `.env` sin imprimirlas. Operan contra `mongo-primary` y comprueban previamente que Docker y ambos contenedores estén saludables.

## Ejecución rápida

Con la infraestructura ya inicializada, reconstruir y ejecutar el script académico completo:

```powershell
.\entregables\script_bd\ejecutar-script-completo.ps1
```

Ejecutar la auditoría integral del proyecto:

```powershell
.\powershell\final-audit.ps1
```

La auditoría ejecuta dos veces el script final, comprueba persistencia mediante un reinicio normal y devuelve un código distinto de cero si alguna prueba falla.

## Entregables del proyecto

- Script final y orquestador: [`entregables/script_bd/`](entregables/script_bd/).
- Diagramas fuente Mermaid: [`diagramas/`](diagramas/).
- Matriz de cumplimiento: [`docs/MATRIZ_CUMPLIMIENTO.md`](docs/MATRIZ_CUMPLIMIENTO.md).
- Resultados técnicos: [`docs/RESULTADOS_TECNICOS.md`](docs/RESULTADOS_TECNICOS.md).
- Guía de capturas: [`evidencias/GUIA_CAPTURAS.md`](evidencias/GUIA_CAPTURAS.md).
- Evidencias por hito: [`evidencias/`](evidencias/).
- Guía para publicación futura: [`docs/GUIA_PUBLICACION_GITHUB.md`](docs/GUIA_PUBLICACION_GITHUB.md).
- Informe académico: pendiente en `informe/`.
- Presentación PPTX: pendiente en `presentacion/`.

No se configuró un remoto ni se publicó el repositorio.

## Fragmentación lógica y replicación física

La fragmentación lógica divide la colección conceptual de pedidos según `sede_id`: S01 se almacena en `pedidos_s01` y S02 en `pedidos_s02`. Los reportes reconstruyen la vista conjunta mediante `$unionWith`.

La replicación física es independiente de esa división: tanto PRIMARY como SECONDARY mantienen una copia completa de `sedes`, `productos`, `clientes`, `pedidos_s01` y `pedidos_s02`. No se utiliza sharding nativo.

## Estructura resumida

```text
docker/               Inicialización interna de MongoDB
scripts/              Fuentes canónicas de base de datos
powershell/           Operación, pruebas y auditoría
entregables/script_bd Script completo generado y orquestador
diagramas/            Fuentes Mermaid
docs/                 Matriz, resultados y guías
evidencias/           Evidencias textuales y guía de capturas
informe/              Informe pendiente
presentacion/         PPTX pendiente
```

## Limitaciones académicas

- Cada fragmento contiene solo 20 pedidos; los tiempos de 0–1 ms no son generalizables.
- El replica set de dos miembros exige ambos votos para mayoría; perder el secundario afecta escrituras con mayoría.
- Los diagramas se entregan como fuentes `.mmd`; no se generaron SVG porque Mermaid CLI no estaba instalado.
- Informe, PPTX, capturas y publicación remota permanecen pendientes.

Ver los servicios:

```powershell
docker compose ps
```

Detener sin eliminar datos:

```powershell
.\powershell\stop-project.ps1
```

Reinicio completo y destructivo (elimina contenedores, volúmenes, datos y keyfile):

```powershell
.\powershell\reset-project.ps1 -Confirmar
```

Después de un reinicio destructivo se debe ejecutar otra vez `initialize-project.ps1`.

## Diseño del Hito 1

- `mongo-primary` publica el puerto local `27017`.
- `mongo-secondary` publica el puerto local `27018`.
- Ambos forman `rsSumaq` en la red `sumaq-mongo-private`.
- Cada nodo tiene su propio volumen de datos.
- Un contenedor auxiliar genera el keyfile en un tercer volumen; el secreto no reside en el árbol del proyecto.
- El primario tiene prioridad electoral 2 y el secundario prioridad 1.
- La fragmentación manual usa `pedidos_s01` y `pedidos_s02`; no existe una colección física `pedidos` ni se usa sharding nativo.

## Diagnóstico básico

```powershell
docker compose config
docker compose ps
docker compose logs mongo-primary
docker compose logs mongo-secondary
```

No publique las salidas de logs sin revisar antes que no contengan información sensible. El alcance y los próximos hitos están en [PROJECT_SPEC.md](PROJECT_SPEC.md) e [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).
